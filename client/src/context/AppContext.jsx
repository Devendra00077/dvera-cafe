import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  CAFE_SETTINGS,
  MENU_ITEMS,
  CATEGORIES,
  COUPONS,
  TABLES,
  SAMPLE_ORDERS,
  SAMPLE_RESERVATIONS,
  INITIAL_ADDRESSES,
} from '../data/cafeData';
import {
  authApi,
  catalogApi,
  cartApi,
  orderApi,
  reservationApi,
  adminApi,
} from '../api';
import { setAccessToken } from '../api/axiosClient';
import { loadRazorpayScript } from '../utils/loadRazorpay';

const AppContext = createContext(null);

const loadLS = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

// --- Normalizers (MongoDB doc -> existing UI shape) ---
const normCategory = (c) => ({
  _id: c._id,
  id: c.slug || c.id,
  name: c.name,
  shortLabel: c.shortLabel || c.name,
  icon: c.icon || 'Flame',
  description: c.description || '',
});

const normItem = (item) => ({
  _id: item._id,
  id: item.slug || item._id || item.id,
  name: item.name,
  category: item.categorySlug || item.category?.slug || item.category,
  categoryName: item.category?.name || item.categoryName || '',
  description: item.description,
  fullDescription: item.fullDescription || item.description,
  price: item.price,
  rating: item.avgRating ?? item.rating ?? 4.8,
  reviewCount: item.reviewCount ?? 0,
  prepTimeMins: item.prepTimeMins ?? 12,
  isVeg: item.isVeg ?? true,
  isAvailable: item.isAvailable ?? true,
  isBestseller: item.isBestseller ?? false,
  isFeatured: item.isFeatured ?? false,
  tags: item.tags || [],
  spiceLevel: item.spiceLevel ?? 0,
  image: typeof item.image === 'string' ? item.image : item.image?.url || '',
});

const normOrder = (o) => ({
  _id: o._id,
  orderNumber: o.orderNumber,
  customerName: o.user?.name || o.deliveryAddress?.fullName || o.customerName || 'Guest',
  customerPhone: o.user?.phone || o.deliveryAddress?.phone || o.customerPhone || '',
  fulfillmentType: o.fulfillmentType,
  deliveryAddress: o.deliveryAddress
    ? `${o.deliveryAddress.street || ''}${o.deliveryAddress.city ? `, ${o.deliveryAddress.city}` : ''}${
        o.deliveryAddress.pincode ? ` - ${o.deliveryAddress.pincode}` : ''
      }`
    : '',
  items: (o.items || []).map((i) => ({
    id: i.foodItem?._id || i.foodItem || i.id,
    name: i.name,
    price: i.unitPrice ?? i.price,
    quantity: i.quantity,
    image: i.image || '',
  })),
  pricing: o.pricing,
  paymentMethod: o.payment?.method || o.paymentMethod || 'COD',
  paymentStatus: o.payment?.status || o.paymentStatus || 'Pending',
  status: o.status,
  customerNote: o.customerNote || '',
  createdAt: o.createdAt
    ? new Date(o.createdAt).toLocaleString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '',
  estimatedMins: o.estimatedMinutes ?? o.estimatedMins ?? 25,
});

const normReservation = (r) => ({
  _id: r._id,
  bookingNumber: r.bookingNumber,
  userName: r.guestSnapshot?.name || r.user?.name || r.userName || 'Guest',
  userEmail: r.guestSnapshot?.email || r.user?.email || r.userEmail || '',
  userPhone: r.guestSnapshot?.phone || r.user?.phone || r.userPhone || '',
  tableId: r.table?._id || r.table || r.tableId,
  tableNumber: r.table?.tableNumber || r.tableNumber || '',
  tableName: r.table?.name || r.tableName || '',
  zone: r.table?.zone || r.zone || '',
  date: r.date,
  session: r.session,
  slotStart: r.slotStart,
  slotEnd: r.slotEnd,
  slotLabel: r.slotLabel || r.slotStart,
  guests: r.guests,
  specialRequests: r.specialRequests || '',
  status: r.status,
});

const normTable = (t) => ({
  _id: t._id,
  id: t._id || t.id,
  tableNumber: t.tableNumber,
  name: t.name,
  minCapacity: t.minCapacity,
  maxCapacity: t.maxCapacity,
  zone: t.zone,
  isActive: t.isActive ?? true,
});

const normCoupon = (c) => ({
  _id: c._id,
  code: c.code,
  title: c.title,
  description: c.description,
  discountType: c.discountType,
  discountValue: c.discountValue,
  minOrderAmount: c.minOrderAmount ?? 0,
  maxDiscountAmount: c.maxDiscountAmount ?? 0,
  applicableFulfillment: c.applicableFulfillment === 'ALL' ? undefined : c.applicableFulfillment,
  validUntil: c.validUntil
    ? new Date(c.validUntil).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '',
  isActive: c.isActive ?? true,
});

const normAddress = (a) => ({
  _id: a._id,
  id: a._id || a.id,
  label: a.label || 'Home',
  fullName: a.fullName || '',
  phone: a.phone || '',
  street: a.street || '',
  city: a.city || 'Indore',
  pincode: a.pincode || '',
  isDefault: a.isDefault ?? false,
});

export function AppProvider({ children }) {
  const [apiLive, setApiLive] = useState(false);
  const [bootLoading, setBootLoading] = useState(false);

  const [settings, setSettings] = useState(() => loadLS('dvera_settings_v3', CAFE_SETTINGS));
  const [menuItems, setMenuItems] = useState(() => loadLS('dvera_menu_v3', MENU_ITEMS));
  const [categories, setCategories] = useState(CATEGORIES);
  const [coupons, setCoupons] = useState(() => loadLS('dvera_coupons', COUPONS));
  const [tables, setTables] = useState(() => loadLS('dvera_tables', TABLES));

  // Cart & Fulfillment
  const [cart, setCart] = useState(() =>
    loadLS('dvera_cart', [
      { id: 'cold-coffee', quantity: 1, note: '' },
      { id: 'peri-peri-fries', quantity: 1, note: '' },
    ])
  );
  const [serverCartPricing, setServerCartPricing] = useState(null);
  const [fulfillmentType, setFulfillmentType] = useState('DELIVERY');
  const [appliedCouponCode, setAppliedCouponCode] = useState('');
  const [addresses, setAddresses] = useState(() => loadLS('dvera_addresses_v3', INITIAL_ADDRESSES));
  const [selectedAddressId, setSelectedAddressId] = useState('addr-1');

  // Orders & Reservations
  const [orders, setOrders] = useState(() => loadLS('dvera_orders_v3', SAMPLE_ORDERS));
  const [reservations, setReservations] = useState(() => loadLS('dvera_reservations', SAMPLE_RESERVATIONS));

  // Auth state
  const [user, setUser] = useState(() =>
    loadLS('dvera_user', {
      name: 'Guest',
      email: '',
      phone: '',
      role: 'customer',
      isLoggedIn: false,
    })
  );

  // Toast feedback
  const [toast, setToast] = useState(null);
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3000);
  }, []);

  const [selectedItem, setSelectedItem] = useState(null);
  const [locationModalOpen, setLocationModalOpen] = useState(false);

  // Persist local fallback state when offline
  useEffect(() => {
    if (!apiLive) localStorage.setItem('dvera_cart', JSON.stringify(cart));
  }, [cart, apiLive]);
  useEffect(() => {
    if (!apiLive) localStorage.setItem('dvera_orders_v3', JSON.stringify(orders));
  }, [orders, apiLive]);
  useEffect(() => {
    if (!apiLive) localStorage.setItem('dvera_reservations', JSON.stringify(reservations));
  }, [reservations, apiLive]);
  useEffect(() => localStorage.setItem('dvera_menu_v3', JSON.stringify(menuItems)), [menuItems]);
  useEffect(() => localStorage.setItem('dvera_coupons', JSON.stringify(coupons)), [coupons]);
  useEffect(() => localStorage.setItem('dvera_tables', JSON.stringify(tables)), [tables]);
  useEffect(() => localStorage.setItem('dvera_settings_v3', JSON.stringify(settings)), [settings]);
  useEffect(() => localStorage.setItem('dvera_addresses_v3', JSON.stringify(addresses)), [addresses]);
  useEffect(() => localStorage.setItem('dvera_user', JSON.stringify(user)), [user]);

  // --- Helper: hydrate authenticated user's server data ---
  const syncUserServerData = useCallback(async (currentUser) => {
    try {
      const [ordersRes, resRes, cartRes] = await Promise.allSettled([
        currentUser.role === 'admin' ? adminApi.listOrders() : orderApi.getMyOrders(),
        currentUser.role === 'admin' ? adminApi.listReservations() : reservationApi.getMyReservations(),
        cartApi.get(fulfillmentType),
      ]);

      if (ordersRes.status === 'fulfilled' && ordersRes.value?.data?.data?.orders) {
        setOrders(ordersRes.value.data.data.orders.map(normOrder));
      }
      if (resRes.status === 'fulfilled' && resRes.value?.data?.data?.reservations) {
        setReservations(resRes.value.data.data.reservations.map(normReservation));
      }
      if (cartRes.status === 'fulfilled' && cartRes.value?.data?.data) {
        const serverItems = cartRes.value.data.data.items || [];
        setCart(serverItems.map((i) => ({ id: i.slug || i.foodItem, _foodId: i.foodItem, quantity: i.quantity, note: i.note || '' })));
        setServerCartPricing(cartRes.value.data.data.pricing || null);
        setAppliedCouponCode(cartRes.value.data.data.pricing?.couponCode || '');
      }

      if (currentUser.role === 'admin') {
        const [tblRes, cpnRes] = await Promise.allSettled([
          adminApi.listTables(),
          adminApi.listCoupons(),
        ]);
        if (tblRes.status === 'fulfilled' && tblRes.value?.data?.data?.tables) {
          setTables(tblRes.value.data.data.tables.map(normTable));
        }
        if (cpnRes.status === 'fulfilled' && cpnRes.value?.data?.data?.coupons) {
          setCoupons(cpnRes.value.data.data.coupons.map(normCoupon));
        }
      }
    } catch {
      // keep existing state cleanly
    }
  }, [fulfillmentType]);

  // --- Boot: probe live backend & hydrate public catalog from MongoDB Atlas ---
  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      setBootLoading(true);
      try {
        const { data } = await catalogApi.health();
        if (cancelled || data?.data?.db !== 'connected') {
          setApiLive(false);
          return;
        }
        setApiLive(true);

        const [sRes, cRes, mRes, cpRes] = await Promise.allSettled([
          catalogApi.getPublicSettings(),
          catalogApi.getCategories(),
          catalogApi.getMenu({ limit: 200 }),
          catalogApi.getActiveCoupons(),
        ]);

        if (cancelled) return;
        if (sRes.status === 'fulfilled' && sRes.value?.data?.data?.settings) {
          setSettings((prev) => ({ ...prev, ...sRes.value.data.data.settings }));
        }
        if (cRes.status === 'fulfilled' && cRes.value?.data?.data?.categories?.length) {
          setCategories([
            {
              id: 'bestsellers',
              name: 'Bestsellers',
              shortLabel: 'Bestsellers',
              icon: 'Flame',
              description: 'Guest favorites & top-ordered picks',
            },
            ...cRes.value.data.data.categories.map(normCategory),
          ]);
        }
        if (mRes.status === 'fulfilled' && mRes.value?.data?.data?.items?.length) {
          setMenuItems(mRes.value.data.data.items.map(normItem));
        }
        if (cpRes.status === 'fulfilled' && cpRes.value?.data?.data?.coupons) {
          setCoupons(cpRes.value.data.data.coupons.map(normCoupon));
        }

        // Try fetching live tables from public availability for today
        const today = new Date().toISOString().split('T')[0];
        const avail = await reservationApi
          .checkAvailability({ date: today, session: 'DINNER', guests: 1 })
          .catch(() => null);
        if (avail?.data?.data?.selectedSlot?.tables?.length) {
          setTables(
            avail.data.data.selectedSlot.tables.map((t) => ({
              _id: t.id,
              id: t.id,
              tableNumber: t.tableNumber,
              name: t.name,
              minCapacity: t.minCapacity,
              maxCapacity: t.maxCapacity,
              zone: t.zone,
              isActive: true,
            }))
          );
        }

        // Restore live authenticated session via refresh cookie / stored token
        const meRes = await authApi.getMe().catch(() => null);
        if (!cancelled && meRes?.data?.data?.user) {
          const u = meRes.data.data.user;
          const loggedUser = { ...u, isLoggedIn: true };
          setUser(loggedUser);
          if (u.addresses?.length) {
            const normAddrs = u.addresses.map(normAddress);
            setAddresses(normAddrs);
            setSelectedAddressId(normAddrs[0].id);
          }
          await syncUserServerData(loggedUser);
        } else if (!cancelled) {
          // Live backend reachable, user not yet signed in
          setUser((prev) => ({ ...prev, isLoggedIn: false }));
          setOrders([]);
          setReservations([]);
        }
      } catch {
        if (!cancelled) setApiLive(false);
      } finally {
        if (!cancelled) setBootLoading(false);
      }
    }
    hydrate();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Auth Actions ---
  const loginUser = async ({ email, password }) => {
    if (!apiLive) {
      const demo = {
        name: email.includes('admin') ? "D'VERA Admin" : 'Aarav Mehta',
        email,
        phone: '+91 8839903548',
        role: email.includes('admin') ? 'admin' : 'customer',
        isLoggedIn: true,
      };
      setUser(demo);
      showToast("Welcome back to D'VERA CAFE!");
      return { ok: true, user: demo };
    }
    try {
      const { data } = await authApi.login({ email, password });
      const { accessToken, user: u } = data.data;
      setAccessToken(accessToken);
      const loggedUser = { ...u, isLoggedIn: true };
      setUser(loggedUser);
      if (u.addresses?.length) {
        const normAddrs = u.addresses.map(normAddress);
        setAddresses(normAddrs);
        setSelectedAddressId(normAddrs[0].id);
      } else {
        setAddresses([]);
      }
      await syncUserServerData(loggedUser);
      showToast("Welcome back to D'VERA CAFE!");
      return { ok: true, user: loggedUser };
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      showToast(msg, 'error');
      return { ok: false, error: msg };
    }
  };

  const registerUser = async ({ name, email, phone, password }) => {
    if (!apiLive) {
      const demo = { name, email, phone, role: 'customer', isLoggedIn: true };
      setUser(demo);
      showToast("Account created! Welcome to D'VERA CAFE");
      return { ok: true, user: demo };
    }
    try {
      const { data } = await authApi.register({ name, email, phone, password });
      const { accessToken, user: u } = data.data;
      setAccessToken(accessToken);
      const loggedUser = { ...u, isLoggedIn: true };
      setUser(loggedUser);
      setAddresses([]);
      await syncUserServerData(loggedUser);
      showToast("Account created! Welcome to D'VERA CAFE");
      return { ok: true, user: loggedUser };
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed';
      showToast(msg, 'error');
      return { ok: false, error: msg };
    }
  };

  const logoutUser = async () => {
    if (apiLive) {
      await authApi.logout().catch(() => {});
      setAccessToken('');
    }
    setUser({ name: 'Guest', email: '', phone: '', role: 'customer', isLoggedIn: false });
    if (apiLive) {
      setOrders([]);
      setReservations([]);
      setCart([]);
      setServerCartPricing(null);
      setAppliedCouponCode('');
    }
    showToast('Signed out cleanly', 'info');
  };

  const updateProfileUser = async ({ name, phone }) => {
    if (apiLive && user.isLoggedIn) {
      try {
        const { data } = await authApi.updateMe({ name, phone });
        setUser((prev) => ({ ...prev, ...data.data.user, isLoggedIn: true }));
        showToast('Profile updated!');
        return true;
      } catch (err) {
        showToast(err.response?.data?.message || 'Could not update profile', 'error');
        return false;
      }
    }
    setUser((prev) => ({ ...prev, name, phone }));
    showToast('Profile updated!');
    return true;
  };

  // --- Cart Helpers ---
  const addToCart = async (itemId, qty = 1, note = '') => {
    const product = menuItems.find((i) => i.id === itemId);
    if (!product || !product.isAvailable) {
      showToast('This item is currently unavailable.', 'error');
      return;
    }

    if (apiLive && user.isLoggedIn && product._id) {
      try {
        const { data } = await cartApi.addItem({ foodItemId: product._id, quantity: qty, note });
        const d = data.data;
        setCart(d.items.map((i) => ({ id: i.slug || i.foodItem, _foodId: i.foodItem, quantity: i.quantity, note: i.note || '' })));
        setServerCartPricing(d.pricing);
        showToast(`${product.name} added to cart`);
        return;
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to update cart', 'error');
        return;
      }
    }

    setCart((prev) => {
      const existing = prev.find((c) => c.id === itemId);
      if (existing) {
        return prev.map((c) =>
          c.id === itemId ? { ...c, quantity: c.quantity + qty, note: note || c.note } : c
        );
      }
      return [...prev, { id: itemId, _foodId: product._id, quantity: qty, note }];
    });
    showToast(`${product.name} added to cart`);
  };

  const updateCartQty = async (itemId, delta) => {
    const existing = cart.find((c) => c.id === itemId);
    if (!existing) return;
    const nextQty = Math.max(0, existing.quantity + delta);

    if (apiLive && user.isLoggedIn && (existing._foodId || menuItems.find((m) => m.id === itemId)?._id)) {
      const foodId = existing._foodId || menuItems.find((m) => m.id === itemId)?._id;
      try {
        const { data } = await cartApi.updateItem(foodId, { quantity: nextQty });
        setCart(data.data.items.map((i) => ({ id: i.slug || i.foodItem, _foodId: i.foodItem, quantity: i.quantity, note: i.note || '' })));
        setServerCartPricing(data.data.pricing);
        return;
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to update cart', 'error');
        return;
      }
    }

    setCart((prev) =>
      prev
        .map((c) => (c.id === itemId ? { ...c, quantity: nextQty } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const removeFromCart = async (itemId) => {
    const existing = cart.find((c) => c.id === itemId);
    const foodId = existing?._foodId || menuItems.find((m) => m.id === itemId)?._id;
    if (apiLive && user.isLoggedIn && foodId) {
      try {
        const { data } = await cartApi.removeItem(foodId);
        setCart(data.data.items.map((i) => ({ id: i.slug || i.foodItem, _foodId: i.foodItem, quantity: i.quantity, note: i.note || '' })));
        setServerCartPricing(data.data.pricing);
        return;
      } catch {
        // fall through
      }
    }
    setCart((prev) => prev.filter((c) => c.id !== itemId));
  };

  const clearCart = async () => {
    if (apiLive && user.isLoggedIn) {
      await cartApi.clear().catch(() => {});
    }
    setCart([]);
    setServerCartPricing(null);
    setAppliedCouponCode('');
  };

  const getItemQty = (itemId) => cart.find((c) => c.id === itemId)?.quantity || 0;

  const cartDetails = useMemo(() => {
    return cart
      .map((entry) => {
        const product = menuItems.find((m) => m.id === entry.id || m._id === entry._foodId);
        if (!product) return null;
        return {
          ...product,
          quantity: entry.quantity,
          note: entry.note,
          lineTotal: product.price * entry.quantity,
        };
      })
      .filter(Boolean);
  }, [cart, menuItems]);

  const cartCount = useMemo(
    () => cartDetails.reduce((sum, item) => sum + item.quantity, 0),
    [cartDetails]
  );

  // Recompute pricing (mirrors server engine for instant UI feedback)
  const pricing = useMemo(() => {
    const subtotal = cartDetails.reduce((sum, item) => sum + item.lineTotal, 0);
    let discountAmount = 0;
    let couponError = '';
    const coupon = coupons.find(
      (c) => c.code.toUpperCase() === appliedCouponCode.trim().toUpperCase() && c.isActive
    );

    if (appliedCouponCode && !coupon) {
      couponError = 'Invalid or expired coupon code.';
    } else if (coupon) {
      if (coupon.applicableFulfillment && coupon.applicableFulfillment !== fulfillmentType) {
        couponError = `Valid only for ${coupon.applicableFulfillment} orders.`;
      } else if (subtotal < coupon.minOrderAmount) {
        couponError = `Add ₹${coupon.minOrderAmount - subtotal} more to unlock ${coupon.code}.`;
      } else {
        discountAmount =
          coupon.discountType === 'PERCENT'
            ? Math.min(Math.round((subtotal * coupon.discountValue) / 100), coupon.maxDiscountAmount)
            : coupon.discountValue;
      }
    }

    const taxable = Math.max(0, subtotal - discountAmount);
    const taxAmount = Math.round((taxable * settings.taxPercent) / 100);
    const deliveryCharge =
      fulfillmentType === 'PICKUP' || subtotal === 0 || subtotal >= settings.freeDeliveryAbove
        ? 0
        : settings.deliveryFee;
    const grandTotal = taxable + taxAmount + deliveryCharge;

    if (apiLive && user.isLoggedIn && serverCartPricing && serverCartPricing.subtotal === subtotal) {
      return { ...serverCartPricing, couponError: couponError || serverCartPricing.couponError || '' };
    }

    return {
      subtotal,
      discountAmount,
      couponCode: discountAmount > 0 ? coupon.code : '',
      couponError,
      taxAmount,
      deliveryCharge,
      grandTotal,
    };
  }, [cartDetails, appliedCouponCode, coupons, fulfillmentType, settings, apiLive, user.isLoggedIn, serverCartPricing]);

  const applyCoupon = async (code) => {
    const normalized = code.trim().toUpperCase();
    if (apiLive && user.isLoggedIn) {
      try {
        const { data } = await cartApi.validateCoupon(normalized, fulfillmentType);
        setAppliedCouponCode(normalized);
        setServerCartPricing(data.data.pricing);
        showToast(`Coupon ${normalized} applied!`);
        return true;
      } catch (err) {
        showToast(err.response?.data?.message || 'Invalid coupon', 'error');
        return false;
      }
    }

    const coupon = coupons.find((c) => c.code === normalized && c.isActive);
    if (!coupon) {
      showToast('Coupon not found or inactive.', 'error');
      return false;
    }
    if (coupon.applicableFulfillment && coupon.applicableFulfillment !== fulfillmentType) {
      showToast(`${normalized} is only valid for ${coupon.applicableFulfillment}.`, 'error');
      return false;
    }
    if (pricing.subtotal < coupon.minOrderAmount) {
      showToast(`Minimum order of ₹${coupon.minOrderAmount} required.`, 'error');
      return false;
    }
    setAppliedCouponCode(normalized);
    showToast(`Coupon ${normalized} applied!`);
    return true;
  };

  const removeCoupon = () => {
    setAppliedCouponCode('');
    setServerCartPricing(null);
    showToast('Coupon removed', 'info');
  };

  const selectedAddress =
    addresses.find((a) => a.id === selectedAddressId) || addresses[0] || null;

  const addAddress = async (addr) => {
    if (apiLive && user.isLoggedIn) {
      try {
        const { data } = await authApi.addAddress({
          ...addr,
          city: addr.city || 'Indore',
          state: addr.state || 'Madhya Pradesh',
          fullName: user.name,
          phone: user.phone,
        });
        const list = data.data.addresses.map(normAddress);
        setAddresses(list);
        setSelectedAddressId(list[list.length - 1].id);
        showToast('Delivery address saved');
        return;
      } catch (err) {
        showToast(err.response?.data?.message || 'Could not save address', 'error');
        return;
      }
    }
    const newAddr = { ...addr, id: `addr-${Date.now()}` };
    setAddresses((prev) => [...prev, newAddr]);
    setSelectedAddressId(newAddr.id);
    showToast('Delivery address saved');
  };

  // --- Orders (live API + Razorpay Checkout modal!) ---
  const placeOrder = async ({ paymentMethod, customerNote }) => {
    if (apiLive) {
      if (!user.isLoggedIn) {
        showToast('Please sign in first to place your order.', 'error');
        return { error: 'AUTH_REQUIRED' };
      }
      try {
        const payload = {
          fulfillmentType,
          paymentMethod,
          couponCode: appliedCouponCode || '',
          customerNote: customerNote || '',
          ...(fulfillmentType === 'DELIVERY' && selectedAddress?._id
            ? { addressId: selectedAddress._id }
            : fulfillmentType === 'DELIVERY' && selectedAddress
            ? { deliveryAddress: selectedAddress }
            : {}),
        };
        const { data } = await orderApi.create(payload);
        const created = data.data.order;
        const rzpInfo = data.data.razorpay;

        if (paymentMethod === 'RAZORPAY' && rzpInfo) {
          const loaded = await loadRazorpayScript();
          if (!loaded) {
            showToast('Unable to load Razorpay SDK.', 'error');
            return { error: 'RZP_LOAD_FAILED' };
          }
          return await new Promise((resolve) => {
            const rzp = new window.Razorpay({
              key: rzpInfo.keyId,
              amount: rzpInfo.amount,
              currency: rzpInfo.currency,
              name: "D'VERA CAFE",
              description: `Order ${created.orderNumber}`,
              order_id: rzpInfo.orderId,
              prefill: { name: user.name, email: user.email, contact: user.phone },
              theme: { color: '#DC4D24' },
              handler: async (resp) => {
                try {
                  const verified = await orderApi.verifyRazorpay({
                    orderNumber: created.orderNumber,
                    ...resp,
                  });
                  const norm = normOrder(verified.data.data.order);
                  setOrders((prev) => [norm, ...prev]);
                  setCart([]);
                  setServerCartPricing(null);
                  setAppliedCouponCode('');
                  showToast(`Order ${norm.orderNumber} paid & placed!`);
                  resolve({ order: norm });
                } catch (err) {
                  showToast(err.response?.data?.message || 'Payment verification failed', 'error');
                  resolve({ error: 'VERIFY_FAILED' });
                }
              },
              modal: {
                ondismiss: () => resolve({ error: 'PAYMENT_CANCELLED' }),
              },
            });
            rzp.open();
          });
        }

        const norm = normOrder(created);
        setOrders((prev) => [norm, ...prev]);
        setCart([]);
        setServerCartPricing(null);
        setAppliedCouponCode('');
        showToast(`Order ${norm.orderNumber} placed successfully!`);
        return { order: norm };
      } catch (err) {
        const msg = err.response?.data?.message || 'Could not place order';
        showToast(msg, 'error');
        return { error: msg };
      }
    }

    // Preview fallback
    const num = `DV-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder = {
      orderNumber: num,
      customerName: user?.name || 'Guest',
      customerPhone: user?.phone || '',
      fulfillmentType,
      deliveryAddress:
        fulfillmentType === 'DELIVERY' && selectedAddress
          ? `${selectedAddress.street}, ${selectedAddress.city} - ${selectedAddress.pincode}`
          : '',
      items: cartDetails.map(({ id, name, price, quantity, image }) => ({
        id,
        name,
        price,
        quantity,
        image,
      })),
      pricing: { ...pricing },
      paymentMethod,
      paymentStatus: paymentMethod === 'RAZORPAY' ? 'Paid' : 'Pending',
      status: 'Pending',
      customerNote,
      createdAt: new Date().toLocaleString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      estimatedMins: fulfillmentType === 'PICKUP' ? 18 : 30,
    };
    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    showToast(`Order ${num} placed successfully!`);
    return { order: newOrder };
  };

  const updateOrderStatus = async (orderNumber, newStatus) => {
    const target = orders.find((o) => o.orderNumber === orderNumber);
    if (apiLive && user.isLoggedIn && target) {
      try {
        if (user.role === 'admin' && target._id) {
          const { data } = await adminApi.updateOrderStatus(target._id, { status: newStatus });
          const norm = normOrder(data.data.order);
          setOrders((prev) => prev.map((o) => (o.orderNumber === orderNumber ? norm : o)));
        } else if (newStatus === 'Cancelled') {
          const { data } = await orderApi.cancel(orderNumber, 'Cancelled by customer');
          const norm = normOrder(data.data.order);
          setOrders((prev) => prev.map((o) => (o.orderNumber === orderNumber ? norm : o)));
        }
        showToast(`Order ${orderNumber} updated to ${newStatus}`);
        return;
      } catch (err) {
        showToast(err.response?.data?.message || 'Status update failed', 'error');
        return;
      }
    }
    setOrders((prev) =>
      prev.map((o) => (o.orderNumber === orderNumber ? { ...o, status: newStatus } : o))
    );
    showToast(`Order ${orderNumber} updated to ${newStatus}`);
  };

  // --- Table Reservations (live double-booking safe) ---
  const getAvailableTables = (date, slotStart, guests) => {
    const bookedTableIds = reservations
      .filter(
        (r) =>
          r.date === date &&
          r.slotStart === slotStart &&
          (r.status === 'Pending' || r.status === 'Confirmed')
      )
      .map((r) => String(r.tableId));
    return tables.map((t) => ({
      ...t,
      isBooked: bookedTableIds.includes(String(t.id)),
      fitsParty: t.maxCapacity >= guests && t.isActive,
      isEligible: t.isActive && t.maxCapacity >= guests && !bookedTableIds.includes(String(t.id)),
    }));
  };

  const fetchLiveAvailability = useCallback(
    async ({ date, session, guests, slotStart }) => {
      if (!apiLive) return null;
      try {
        const { data } = await reservationApi.checkAvailability({ date, session, guests, slotStart });
        return data.data;
      } catch {
        return null;
      }
    },
    [apiLive]
  );

  const createReservation = async (payload) => {
    if (apiLive) {
      if (!user.isLoggedIn) {
        showToast('Please sign in first to confirm your table booking.', 'error');
        return { error: 'AUTH_REQUIRED' };
      }
      try {
        const { data } = await reservationApi.create({
          tableId: payload.tableId,
          date: payload.date,
          session: payload.session,
          slotStart: payload.slotStart,
          guests: payload.guests,
          guestName: payload.userName,
          guestPhone: payload.userPhone,
          specialRequests: payload.specialRequests,
        });
        const norm = normReservation(data.data.reservation);
        setReservations((prev) => [norm, ...prev]);
        showToast(`Table ${norm.tableNumber} reserved! (${norm.bookingNumber})`);
        return { reservation: norm };
      } catch (err) {
        const msg = err.response?.data?.message || 'Reservation failed';
        showToast(msg, 'error');
        return { error: msg };
      }
    }

    const conflict = reservations.some(
      (r) =>
        r.tableId === payload.tableId &&
        r.date === payload.date &&
        r.slotStart === payload.slotStart &&
        (r.status === 'Pending' || r.status === 'Confirmed')
    );
    if (conflict) {
      showToast('This table was just booked for that slot. Please pick another.', 'error');
      return { error: 'CONFLICT' };
    }
    const table = tables.find((t) => t.id === payload.tableId);
    const bookingNumber = `TBL-${payload.date.replace(/-/g, '')}-${Math.floor(100 + Math.random() * 899)}`;
    const newRes = {
      bookingNumber,
      ...payload,
      tableNumber: table?.tableNumber || '',
      tableName: table?.name || '',
      zone: table?.zone || '',
      status: 'Confirmed',
    };
    setReservations((prev) => [newRes, ...prev]);
    showToast(`Table ${table?.tableNumber} reserved! (${bookingNumber})`);
    return { reservation: newRes };
  };

  const updateReservationStatus = async (bookingNumber, status) => {
    const target = reservations.find((r) => r.bookingNumber === bookingNumber);
    if (apiLive && user.isLoggedIn && target) {
      try {
        if (user.role === 'admin' && target._id) {
          const { data } = await adminApi.updateReservationStatus(target._id, { status });
          setReservations((prev) =>
            prev.map((r) =>
              r.bookingNumber === bookingNumber ? { ...r, status: data.data.reservation.status } : r
            )
          );
        } else if (status === 'Cancelled') {
          await reservationApi.cancel(bookingNumber, 'Cancelled by guest');
          setReservations((prev) =>
            prev.map((r) => (r.bookingNumber === bookingNumber ? { ...r, status: 'Cancelled' } : r))
          );
        }
        showToast(`Reservation ${bookingNumber} marked ${status}`);
        return;
      } catch (err) {
        showToast(err.response?.data?.message || 'Could not update reservation', 'error');
        return;
      }
    }
    setReservations((prev) =>
      prev.map((r) => (r.bookingNumber === bookingNumber ? { ...r, status } : r))
    );
    showToast(`Reservation ${bookingNumber} marked ${status}`);
  };

  // --- Admin Menu & Config helpers ---
  const toggleItemAvailability = async (itemId) => {
    const target = menuItems.find((i) => i.id === itemId);
    if (!target) return;
    if (apiLive && user.role === 'admin' && target._id) {
      try {
        await adminApi.toggleAvailability(target._id, !target.isAvailable);
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to update availability', 'error');
        return;
      }
    }
    setMenuItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, isAvailable: !i.isAvailable } : i))
    );
  };

  const addMenuItem = async (item) => {
    if (apiLive && user.role === 'admin') {
      try {
        const { data } = await adminApi.createMenuItem({
          name: item.name,
          categorySlug: item.category,
          description: item.description,
          price: Number(item.price),
          isVeg: item.isVeg ?? true,
          isAvailable: item.isAvailable ?? true,
          isBestseller: item.isBestseller ?? false,
          spiceLevel: item.spiceLevel ?? 0,
          tags: item.tags || [],
          image: { url: item.image || '/images/hero-platter.jpg' },
        });
        setMenuItems((prev) => [...prev, normItem(data.data.item)]);
        showToast(`${item.name} added to MongoDB menu!`);
        return;
      } catch (err) {
        showToast(err.response?.data?.message || 'Could not add dish', 'error');
        return;
      }
    }
    const slug = item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const cat = categories.find((c) => c.id === item.category);
    setMenuItems((prev) => [
      ...prev,
      {
        ...item,
        id: `${slug}-${Date.now()}`,
        categoryName: cat?.name || 'Specials',
        rating: 4.8,
        reviewCount: 0,
        image: item.image || '/images/hero-platter.jpg',
      },
    ]);
    showToast(`${item.name} added to menu`);
  };

  const updateMenuItem = (id, patch) => {
    setMenuItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
    showToast('Menu item updated');
  };

  const deleteMenuItem = async (id) => {
    const target = menuItems.find((i) => i.id === id);
    if (apiLive && user.role === 'admin' && target?._id) {
      try {
        await adminApi.deleteMenuItem(target._id);
      } catch (err) {
        showToast(err.response?.data?.message || 'Could not delete item', 'error');
        return;
      }
    }
    setMenuItems((prev) => prev.filter((i) => i.id !== id));
    showToast('Menu item deleted', 'info');
  };

  const saveCafeSettings = async (nextSettings) => {
    if (apiLive && user.role === 'admin') {
      try {
        const { data } = await adminApi.updateSettings(nextSettings);
        setSettings((prev) => ({ ...prev, ...data.data.settings }));
        showToast('Cafe settings saved to MongoDB!');
        return;
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to save settings', 'error');
        return;
      }
    }
    setSettings((prev) => ({ ...prev, ...nextSettings }));
    showToast('Cafe settings saved!');
  };

  const value = {
    apiLive,
    bootLoading,
    settings,
    setSettings: saveCafeSettings,
    menuItems,
    categories,
    coupons,
    setCoupons,
    tables,
    setTables,
    cart,
    cartDetails,
    cartCount,
    fulfillmentType,
    setFulfillmentType,
    appliedCouponCode,
    pricing,
    applyCoupon,
    removeCoupon,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    getItemQty,
    addresses,
    selectedAddress,
    selectedAddressId,
    setSelectedAddressId,
    addAddress,
    orders,
    placeOrder,
    updateOrderStatus,
    reservations,
    getAvailableTables,
    fetchLiveAvailability,
    createReservation,
    updateReservationStatus,
    toggleItemAvailability,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    user,
    setUser,
    loginUser,
    registerUser,
    logoutUser,
    updateProfileUser,
    toast,
    showToast,
    selectedItem,
    setSelectedItem,
    locationModalOpen,
    setLocationModalOpen,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
