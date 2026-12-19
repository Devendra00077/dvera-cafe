import React from 'react';
import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import {
  Home,
  LayoutGrid,
  ShoppingCart,
  CalendarClock,
  User,
  Bell,
  MapPin,
  Search,
  ChevronDown,
  ShieldCheck,
  Phone,
  Clock,
  Instagram,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import BrandLogo from '../ui/BrandLogo';
import Toast from '../ui/Toast';
import ItemDetailModal from '../menu/ItemDetailModal';
import LocationModal from './LocationModal';

export default function CustomerLayout() {
  const { cartCount, fulfillmentType, selectedAddress, setLocationModalOpen, settings } = useApp();
  const location = useLocation();
  const isHome = location.pathname === '/';

  const desktopLinks = [
    { to: '/', label: 'Home' },
    { to: '/menu', label: 'Menu' },
    { to: '/reservations', label: 'Reserve Table' },
    { to: '/offers', label: 'Offers' },
    { to: '/orders', label: 'Orders' },
  ];

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      {/* Desktop Sticky Navbar */}
      <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur-md border-b border-sand/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          {/* Top row */}
          <div className="h-[68px] md:h-[76px] flex items-center justify-between gap-4">
            <BrandLogo compact={false} />

            {/* Desktop Center Nav */}
            <nav className="hidden md:flex items-center gap-1 bg-cream-deep/80 p-1 rounded-full border border-sand/70">
              {desktopLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `px-4 py-2 rounded-full text-[13.5px] font-semibold transition-all ${
                      isActive
                        ? 'bg-terracotta text-white shadow-sm'
                        : 'text-espresso/80 hover:text-espresso hover:bg-white/70'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLocationModalOpen(true)}
                className="hidden lg:inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white border border-sand text-[12.5px] font-semibold text-espresso hover:border-terracotta/50 transition max-w-[200px]"
              >
                <MapPin className="w-3.5 h-3.5 text-terracotta shrink-0" />
                <span className="truncate">
                  {fulfillmentType === 'PICKUP'
                    ? 'Cafe Pickup'
                    : selectedAddress?.label || 'Set Address'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-cocoa shrink-0" />
              </button>

              <Link
                to="/offers"
                aria-label="Offers and notifications"
                className="w-10 h-10 rounded-full bg-cream-deep hover:bg-sand/80 text-espresso flex items-center justify-center relative transition"
              >
                <Bell className="w-[18px] h-[18px]" />
                <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-terracotta ring-2 ring-cream-deep" />
              </Link>

              <Link
                to="/profile"
                aria-label="Profile"
                className="w-10 h-10 rounded-full bg-cream-deep hover:bg-sand/80 text-espresso flex items-center justify-center transition"
              >
                <User className="w-[18px] h-[18px]" />
              </Link>

              <Link
                to="/cart"
                className="hidden md:inline-flex items-center gap-2 h-10 px-4 rounded-full bg-terracotta hover:bg-terracotta-hover text-white font-semibold text-[13.5px] shadow-pill transition active:scale-95"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Cart</span>
                {cartCount > 0 && (
                  <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-white text-terracotta text-[11px] font-extrabold flex items-center justify-center tabular-nums">
                    {cartCount}
                  </span>
                )}
              </Link>
            </div>
          </div>

          {/* Mobile Deliver-To + Search Pill (Exact reference image placement) */}
          {isHome && (
            <div className="pb-3 md:hidden">
              <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-white border border-sand shadow-card">
                <button
                  type="button"
                  onClick={() => setLocationModalOpen(true)}
                  className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
                >
                  <MapPin className="w-[18px] h-[18px] text-terracotta shrink-0 fill-terracotta/15" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-terracotta leading-none">
                      {fulfillmentType === 'PICKUP' ? 'Pickup from' : 'Deliver to'}
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <span className="text-[13px] font-semibold text-espresso truncate">
                        {fulfillmentType === 'PICKUP'
                          ? settings.shortAddress
                          : selectedAddress
                          ? `${selectedAddress.street}`
                          : 'Select delivery address'}
                      </span>
                      <ChevronDown className="w-3.5 h-3.5 text-cocoa shrink-0" />
                    </div>
                  </div>
                </button>
                <Link
                  to="/menu?focus=search"
                  aria-label="Search menu"
                  className="w-9 h-9 rounded-xl bg-cream hover:bg-cream-deep flex items-center justify-center text-espresso shrink-0"
                >
                  <Search className="w-[18px] h-[18px]" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-24 md:pb-12">
        <Outlet />
      </main>

      {/* Footer (desktop & scrolled bottom) */}
      <footer className="hidden md:block bg-espresso text-cream/90 mt-8">
        <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <BrandLogo light />
            <p className="text-[13px] text-cream/70 leading-relaxed">
              Cozy single-origin coffee, crispy snacks, gourmet Veg &amp; Non-Veg mains, seafood specials &amp; warm desserts for dine-in, pickup &amp; delivery.
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-semibold text-emerald-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Veg Options
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-semibold text-red-300">
                <span className="w-2 h-2 rounded-full bg-red-400" />
                Non-Veg Specials
              </span>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-white text-[14px] mb-3">Quick Links</h4>
            <ul className="space-y-2 text-[13px] text-cream/75">
              <li><Link to="/menu" className="hover:text-terracotta transition">Full Food Menu</Link></li>
              <li><Link to="/reservations" className="hover:text-terracotta transition">Reserve a Table</Link></li>
              <li><Link to="/offers" className="hover:text-terracotta transition">Offers &amp; Coupons</Link></li>
              <li><Link to="/orders" className="hover:text-terracotta transition">Track Your Order</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white text-[14px] mb-3">Visit D&apos;VERA</h4>
            <ul className="space-y-2.5 text-[13px] text-cream/75">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-terracotta shrink-0" />
                <span>{settings.hours}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-terracotta shrink-0" />
                <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} className="hover:text-terracotta transition">
                  {settings.phone}
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-white text-[14px]">Management</h4>
            <p className="text-[12.5px] text-cream/65">
              Preview the cafe operations panel for orders, menu, tables &amp; reservations.
            </p>
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-terracotta text-white text-[13px] font-semibold transition"
            >
              <ShieldCheck className="w-4 h-4" />
              Open Admin Dashboard
            </Link>
            <div className="flex items-center gap-2 pt-2 text-cream/60 text-[12px]">
              <Instagram className="w-4 h-4" /> @dveracafe.in
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-[12px] text-cream/55">
          © {new Date().getFullYear()} D&apos;VERA CAFE. Crafted with warmth.
        </div>
      </footer>

      {/* Mobile Floating Bottom Navigation Bar (Reference Image Match) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-cream-soft/95 backdrop-blur-lg border-t border-sand shadow-nav px-3 pt-2 pb-[max(0.65rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-around max-w-md mx-auto">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 transition-all ${
                isActive
                  ? 'w-14 h-12 rounded-2xl bg-terracotta text-white shadow-pill'
                  : 'w-14 h-12 text-cocoa hover:text-espresso'
              }`
            }
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] font-semibold">Home</span>
          </NavLink>

          <NavLink
            to="/menu"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 transition-all ${
                isActive
                  ? 'w-14 h-12 rounded-2xl bg-terracotta text-white shadow-pill'
                  : 'w-14 h-12 text-cocoa hover:text-espresso'
              }`
            }
          >
            <LayoutGrid className="w-5 h-5" />
            <span className="text-[10px] font-semibold">Menu</span>
          </NavLink>

          {/* Emphasized Center Circular Orange Cart Button */}
          <NavLink
            to="/cart"
            aria-label="Shopping cart"
            className="relative -mt-6 w-14 h-14 rounded-full bg-terracotta text-white shadow-pill ring-4 ring-cream-soft flex items-center justify-center active:scale-95 transition"
          >
            <ShoppingCart className="w-6 h-6" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[21px] h-[21px] px-1 rounded-full bg-white text-espresso border-2 border-terracotta text-[11px] font-extrabold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            )}
          </NavLink>

          <NavLink
            to="/reservations"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 transition-all ${
                isActive
                  ? 'w-14 h-12 rounded-2xl bg-terracotta text-white shadow-pill'
                  : 'w-14 h-12 text-cocoa hover:text-espresso'
              }`
            }
          >
            <CalendarClock className="w-5 h-5" />
            <span className="text-[10px] font-semibold">Reserve</span>
          </NavLink>

          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 transition-all ${
                isActive
                  ? 'w-14 h-12 rounded-2xl bg-terracotta text-white shadow-pill'
                  : 'w-14 h-12 text-cocoa hover:text-espresso'
              }`
            }
          >
            <User className="w-5 h-5" />
            <span className="text-[10px] font-semibold">Profile</span>
          </NavLink>
        </div>
      </nav>

      {/* Global Overlays */}
      <ItemDetailModal />
      <LocationModal />
      <Toast />
    </div>
  );
}
