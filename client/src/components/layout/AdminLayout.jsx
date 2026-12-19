import React, { useState } from 'react';
import { NavLink, Link, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  UtensilsCrossed,
  CalendarClock,
  Tag,
  Settings,
  ArrowLeft,
  Menu,
  X,
  Armchair,
} from 'lucide-react';
import BrandLogo from '../ui/BrandLogo';
import Toast from '../ui/Toast';
import { useApp } from '../../context/AppContext';

export default function AdminLayout() {
  const { orders, reservations, apiLive } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
  const pendingRes = reservations.filter((r) => r.status === 'Pending').length;

  const links = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/orders', label: 'Orders', icon: ClipboardList, badge: pendingOrders },
    { to: '/admin/menu', label: 'Menu Items', icon: UtensilsCrossed },
    { to: '/admin/reservations', label: 'Reservations', icon: CalendarClock, badge: pendingRes },
    { to: '/admin/tables', label: 'Tables', icon: Armchair },
    { to: '/admin/coupons', label: 'Coupons', icon: Tag },
    { to: '/admin/settings', label: 'Cafe Settings', icon: Settings },
  ];

  const renderLinks = (onNavigate) => (
    <nav className="space-y-1">
      {links.map((link) => {
        const Icon = link.icon;
        return (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13.5px] font-semibold transition ${
                isActive
                  ? 'bg-terracotta text-white shadow-sm'
                  : 'text-espresso/80 hover:bg-cream-deep hover:text-espresso'
              }`
            }
          >
            <span className="inline-flex items-center gap-2.5">
              <Icon className="w-[18px] h-[18px]" />
              {link.label}
            </span>
            {link.badge > 0 && (
              <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-white text-terracotta text-[11px] font-extrabold flex items-center justify-center tabular-nums shadow-sm">
                {link.badge}
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#F7F3EC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-white border-r border-sand p-4 sticky top-0 h-screen">
        <div className="pb-5 mb-4 border-b border-sand">
          <BrandLogo compact to="/admin" />
          <p className="text-[11px] font-bold uppercase tracking-wider text-cocoa mt-2">
            Admin Console
          </p>
        </div>
        <div className="flex-1 overflow-y-auto">{renderLinks()}</div>
        <Link
          to="/"
          className="mt-4 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cream border border-sand text-[13px] font-semibold text-espresso hover:bg-cream-deep transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Storefront
        </Link>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-espresso/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64 bg-white h-full p-4 flex flex-col shadow-card-hover">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-sand">
              <BrandLogo compact to="/admin" />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="w-8 h-8 rounded-full bg-cream-deep flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1">{renderLinks(() => setSidebarOpen(false))}</div>
            <Link
              to="/"
              onClick={() => setSidebarOpen(false)}
              className="mt-4 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cream border border-sand text-[13px] font-semibold text-espresso"
            >
              <ArrowLeft className="w-4 h-4" /> Customer Site
            </Link>
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white/95 backdrop-blur border-b border-sand px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-9 h-9 rounded-xl bg-cream-deep flex items-center justify-center text-espresso"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-bold text-[15px] text-espresso">
              D&apos;VERA CAFE Operations
            </span>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-[11px] font-bold ${
              apiLive ? 'bg-herb-soft text-herb' : 'bg-terracotta-soft text-terracotta'
            }`}
          >
            {apiLive ? '● Live MongoDB' : 'Preview Mode'}
          </span>
        </header>

        <main className="p-4 sm:p-6 md:p-8 flex-1 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <Toast />
    </div>
  );
}
