import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  ClipboardList,
  CalendarClock,
  UtensilsCrossed,
  Plus,
  Trash2,
  Check,
  X,
  ArrowRight,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { adminApi } from '../../api';
import {
  formatCurrency,
  formatDate,
  ORDER_STATUS_META,
  RESERVATION_STATUS_META,
} from '../../utils/formatters';
import VegBadge from '../../components/ui/VegBadge';

const ALL_ORDER_STATUSES = [
  'Pending',
  'Accepted',
  'Preparing',
  'Ready',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export function AdminDashboard() {
  const { orders, reservations, menuItems, tables } = useApp();
  const revenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((s, o) => s + o.pricing.grandTotal, 0);
  const activeOrders = orders.filter(
    (o) => !['Delivered', 'Cancelled'].includes(o.status)
  ).length;
  const activeRes = reservations.filter(
    (r) => r.status === 'Pending' || r.status === 'Confirmed'
  ).length;

  const stats = [
    { label: 'Total Revenue', value: formatCurrency(revenue), icon: IndianRupee, tone: 'bg-terracotta-soft text-terracotta' },
    { label: 'Active Orders', value: activeOrders, icon: ClipboardList, tone: 'bg-amber-100 text-amber-700' },
    { label: 'Active Bookings', value: activeRes, icon: CalendarClock, tone: 'bg-herb-soft text-herb' },
    { label: 'Menu Items', value: `${menuItems.filter((i) => i.isAvailable).length}/${menuItems.length}`, icon: UtensilsCrossed, tone: 'bg-cream-deep text-espresso' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-espresso">Dashboard Overview</h1>
        <p className="text-[13px] text-cocoa">Real-time snapshot of D&apos;VERA CAFE orders, menu &amp; tables</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="bg-white rounded-2xl border border-sand p-4 shadow-card space-y-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.tone}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[12px] font-semibold text-cocoa">{s.label}</p>
                <p className="text-2xl font-extrabold text-espresso tabular-nums mt-0.5">{s.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-sand p-5 shadow-card space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-[15px] text-espresso">Recent Orders</h2>
            <Link to="/admin/orders" className="text-[12.5px] font-bold text-terracotta inline-flex items-center gap-1">
              Manage <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-sand/70">
            {orders.slice(0, 4).map((o) => (
              <div key={o.orderNumber} className="py-3 flex items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-[13.5px] text-espresso tabular-nums">{o.orderNumber}</p>
                  <p className="text-[12px] text-cocoa">{o.customerName} · {o.fulfillmentType}</p>
                </div>
                <div className="text-right">
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${ORDER_STATUS_META[o.status]?.color}`}>
                    {o.status}
                  </span>
                  <p className="text-[12.5px] font-bold text-terracotta tabular-nums mt-0.5">
                    {formatCurrency(o.pricing.grandTotal)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-sand p-5 shadow-card space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-[15px] text-espresso">Today&apos;s Reservations ({tables.length} tables)</h2>
            <Link to="/admin/reservations" className="text-[12.5px] font-bold text-terracotta inline-flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-sand/70">
            {reservations.slice(0, 4).map((r) => (
              <div key={r.bookingNumber} className="py-3 flex items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-[13.5px] text-espresso">
                    {r.tableNumber} · {r.userName} ({r.guests} guests)
                  </p>
                  <p className="text-[12px] text-cocoa">{r.session} · {r.slotLabel}</p>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${RESERVATION_STATUS_META[r.status]}`}>
                  {r.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminOrders() {
  const { orders, updateOrderStatus } = useApp();
  const [filter, setFilter] = useState('All');

  const filtered = filter === 'All' ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-espresso">Orders Management</h1>
        <p className="text-[13px] text-cocoa">Accept, update progress, and manage Delivery &amp; Pickup orders</p>
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {['All', ...ALL_ORDER_STATUSES].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold shrink-0 border transition ${
              filter === st ? 'bg-espresso text-white border-espresso' : 'bg-white text-espresso border-sand'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((order) => (
          <div key={order.orderNumber} className="bg-white rounded-2xl border border-sand p-4 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-extrabold text-[14.5px] text-espresso tabular-nums">{order.orderNumber}</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-cream-deep text-cocoa">
                  {order.fulfillmentType}
                </span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-cream border border-sand text-espresso">
                  {order.paymentMethod}
                </span>
              </div>
              <p className="text-[12.5px] text-cocoa">
                {order.customerName} · {order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
              </p>
              <p className="text-[13px] font-bold text-terracotta tabular-nums">
                {formatCurrency(order.pricing.grandTotal)}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={order.status}
                onChange={(e) => updateOrderStatus(order.orderNumber, e.target.value)}
                className="px-3 py-2 rounded-xl bg-cream border border-sand text-[13px] font-bold text-espresso focus:outline-none focus:border-terracotta"
              >
                {ALL_ORDER_STATUSES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminMenu() {
  const { menuItems, categories, toggleItemAvailability, addMenuItem, deleteMenuItem } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [form, setForm] = useState({
    name: '',
    category: 'signature-drinks',
    description: '',
    price: 199,
    isVeg: true,
    isAvailable: true,
    isBestseller: false,
    spiceLevel: 0,
    tags: [],
  });

  const visibleItems = menuItems.filter((item) => {
    if (catFilter !== 'all' && item.category !== catFilter) return false;
    if (
      search.trim() &&
      !item.name.toLowerCase().includes(search.toLowerCase()) &&
      !item.categoryName.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addMenuItem({ ...form, price: Number(form.price) });
    setForm({
      name: '',
      category: 'signature-drinks',
      description: '',
      price: 199,
      isVeg: true,
      isAvailable: true,
      isBestseller: false,
      spiceLevel: 0,
      tags: [],
    });
    setShowAdd(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-espresso">Menu Items ({menuItems.length})</h1>
          <p className="text-[13px] text-cocoa">Manage availability, pricing &amp; add new Veg / Non-Veg dishes</p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((s) => !s)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-terracotta text-white font-semibold text-[13px] shadow-pill shrink-0"
        >
          <Plus className="w-4 h-4" /> Add Dish
        </button>
      </div>

      {/* Search & Category filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search menu items..."
          className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-sand text-[13.5px] focus:outline-none focus:border-terracotta"
        />
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl bg-white border border-sand text-[13.5px] font-semibold focus:outline-none focus:border-terracotta"
        >
          <option value="all">All Categories ({menuItems.length})</option>
          {categories.filter((c) => c.id !== 'bestsellers').map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="bg-white rounded-2xl border border-sand p-5 shadow-card grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            required
            placeholder="Dish Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-cream border border-sand text-[13px]"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-cream border border-sand text-[13px]"
          >
            {categories.filter((c) => c.id !== 'bestsellers').map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <input
            type="number"
            required
            min="1"
            placeholder="Price (₹)"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-cream border border-sand text-[13px]"
          />
          <input
            required
            placeholder="Short description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-cream border border-sand text-[13px]"
          />
          <div className="sm:col-span-2 lg:col-span-4 flex items-center justify-between flex-wrap gap-3">
            <label className="inline-flex items-center gap-2 text-[13px] font-semibold text-espresso cursor-pointer">
              <input
                type="checkbox"
                checked={form.isVeg}
                onChange={(e) => setForm({ ...form, isVeg: e.target.checked })}
                className="w-4 h-4 accent-herb"
              />
              Vegetarian Dish (uncheck for Non-Veg)
            </label>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-full bg-cream-deep text-[13px] font-semibold">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 rounded-full bg-espresso text-white text-[13px] font-semibold">
                Save Item
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-sand shadow-card overflow-x-auto">
        <table className="w-full text-left text-[13px] min-w-[640px]">
          <thead className="bg-cream border-b border-sand text-[11.5px] uppercase tracking-wider text-cocoa">
            <tr>
              <th className="px-4 py-3">Item ({visibleItems.length})</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand/60">
            {visibleItems.map((item) => (
              <tr key={item.id} className="hover:bg-cream/50">
                <td className="px-4 py-3 flex items-center gap-3">
                  <img src={item.image} alt={item.name} className="w-11 h-11 rounded-xl object-cover bg-cream-soft shrink-0" />
                  <div>
                    <div className="font-bold text-espresso flex items-center gap-1.5">
                      <VegBadge isVeg={item.isVeg} /> {item.name}
                    </div>
                    <div className="text-[11.5px] text-cocoa">{item.description}</div>
                  </div>
                </td>
                <td className="px-4 py-3 text-cocoa font-medium">{item.categoryName}</td>
                <td className="px-4 py-3 font-bold text-terracotta tabular-nums">{formatCurrency(item.price)}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleItemAvailability(item.id)}
                    className={`inline-flex items-center gap-1.5 text-[12px] font-bold ${
                      item.isAvailable ? 'text-herb' : 'text-cocoa'
                    }`}
                  >
                    {item.isAvailable ? (
                      <><ToggleRight className="w-5 h-5" /> Available</>
                    ) : (
                      <><ToggleLeft className="w-5 h-5" /> Sold Out</>
                    )}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => deleteMenuItem(item.id)}
                    className="p-2 rounded-lg text-cocoa hover:text-chili hover:bg-red-50 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminReservations() {
  const { reservations, updateReservationStatus } = useApp();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-espresso">Reservations</h1>
        <p className="text-[13px] text-cocoa">Approve, complete, or cancel Lunch &amp; Dinner table bookings</p>
      </div>
      <div className="space-y-3">
        {reservations.map((r) => (
          <div key={r.bookingNumber} className="bg-white rounded-2xl border border-sand p-4 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-extrabold text-[14px] text-terracotta tabular-nums">{r.bookingNumber}</span>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${RESERVATION_STATUS_META[r.status]}`}>
                  {r.status}
                </span>
              </div>
              <p className="font-bold text-[14px] text-espresso">
                {r.userName} · Table {r.tableNumber} ({r.zone}) · {r.guests} guests
              </p>
              <p className="text-[12px] text-cocoa">
                {formatDate(r.date)} · {r.session} · {r.slotLabel}
              </p>
              {r.specialRequests && <p className="text-[12px] italic text-cocoa">“{r.specialRequests}”</p>}
            </div>
            <div className="flex items-center gap-2">
              {r.status === 'Pending' && (
                <button
                  type="button"
                  onClick={() => updateReservationStatus(r.bookingNumber, 'Confirmed')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-herb text-white text-[12px] font-bold"
                >
                  <Check className="w-3.5 h-3.5" /> Approve
                </button>
              )}
              {r.status === 'Confirmed' && (
                <button
                  type="button"
                  onClick={() => updateReservationStatus(r.bookingNumber, 'Completed')}
                  className="px-3 py-1.5 rounded-full bg-espresso text-white text-[12px] font-bold"
                >
                  Complete
                </button>
              )}
              {(r.status === 'Pending' || r.status === 'Confirmed') && (
                <button
                  type="button"
                  onClick={() => updateReservationStatus(r.bookingNumber, 'Cancelled')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-50 text-chili border border-red-200 text-[12px] font-bold"
                >
                  <X className="w-3.5 h-3.5" /> Cancel
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminTables() {
  const { tables, setTables, showToast, apiLive, user } = useApp();
  const toggle = async (id) => {
    const target = tables.find((t) => t.id === id);
    if (!target) return;
    if (apiLive && user.role === 'admin' && target._id) {
      try {
        await adminApi.updateTable(target._id, { isActive: !target.isActive });
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to update table', 'error');
        return;
      }
    }
    setTables((prev) => prev.map((t) => (t.id === id ? { ...t, isActive: !t.isActive } : t)));
    showToast('Table status updated');
  };
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-espresso">Cafe Tables ({tables.length})</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {tables.map((t) => (
          <div key={t.id} className="bg-white rounded-2xl border border-sand p-4 shadow-card space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-lg font-extrabold text-espresso">{t.tableNumber}</span>
              <button
                type="button"
                onClick={() => toggle(t.id)}
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                  t.isActive ? 'bg-herb-soft text-herb' : 'bg-stone-200 text-cocoa'
                }`}
              >
                {t.isActive ? 'Active' : 'Disabled'}
              </button>
            </div>
            <p className="font-semibold text-[13.5px] text-espresso">{t.name}</p>
            <p className="text-[12px] text-cocoa">{t.zone} · Capacity {t.minCapacity}–{t.maxCapacity}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminCoupons() {
  const { coupons, setCoupons, showToast, apiLive, user } = useApp();
  const toggle = async (code) => {
    const target = coupons.find((c) => c.code === code);
    if (!target) return;
    if (apiLive && user.role === 'admin' && target._id) {
      try {
        await adminApi.updateCoupon(target._id, { isActive: !target.isActive });
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to update coupon', 'error');
        return;
      }
    }
    setCoupons((prev) => prev.map((c) => (c.code === code ? { ...c, isActive: !c.isActive } : c)));
    showToast(`Coupon ${code} updated`);
  };
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-espresso">Coupons &amp; Offers</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {coupons.map((c) => (
          <div key={c.code} className="bg-white rounded-2xl border border-sand p-4 shadow-card space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-terracotta tracking-wider">{c.code}</span>
              <button
                type="button"
                onClick={() => toggle(c.code)}
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                  c.isActive ? 'bg-herb-soft text-herb' : 'bg-stone-200 text-cocoa'
                }`}
              >
                {c.isActive ? 'Active' : 'Paused'}
              </button>
            </div>
            <p className="font-bold text-[14px] text-espresso">{c.title}</p>
            <p className="text-[12px] text-cocoa">{c.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminSettings() {
  const { settings, setSettings } = useApp();
  const [form, setForm] = useState(settings);
  const save = async (e) => {
    e.preventDefault();
    await setSettings({
      ...form,
      taxPercent: Number(form.taxPercent),
      deliveryFee: Number(form.deliveryFee),
      freeDeliveryAbove: Number(form.freeDeliveryAbove),
    });
  };
  return (
    <form onSubmit={save} className="space-y-5 max-w-2xl">
      <h1 className="text-2xl font-extrabold text-espresso">Cafe Settings</h1>
      <div className="bg-white rounded-2xl border border-sand p-5 shadow-card space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="text-[12px] font-semibold text-cocoa block mb-1">Phone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-sand text-[13.5px]" />
          </div>
          <div>
            <label className="text-[12px] font-semibold text-cocoa block mb-1">Hours</label>
            <input value={form.hours} onChange={(e) => setForm({ ...form, hours: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-sand text-[13.5px]" />
          </div>
          <div>
            <label className="text-[12px] font-semibold text-cocoa block mb-1">GST %</label>
            <input type="number" value={form.taxPercent} onChange={(e) => setForm({ ...form, taxPercent: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-sand text-[13.5px]" />
          </div>
          <div>
            <label className="text-[12px] font-semibold text-cocoa block mb-1">Delivery Fee (₹)</label>
            <input type="number" value={form.deliveryFee} onChange={(e) => setForm({ ...form, deliveryFee: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-sand text-[13.5px]" />
          </div>
        </div>
        <div>
          <label className="text-[12px] font-semibold text-cocoa block mb-1">Address</label>
          <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-sand text-[13.5px]" />
        </div>
        <button type="submit" className="px-6 py-2.5 rounded-full bg-terracotta text-white font-semibold text-[13.5px]">
          Save Settings
        </button>
      </div>
    </form>
  );
}
