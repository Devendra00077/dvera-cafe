import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  MapPin,
  ShoppingBag,
  CalendarClock,
  ShieldCheck,
  ArrowRight,
  LogOut,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function ProfilePage() {
  const { user, updateProfileUser, logoutUser, addresses, orders, reservations } = useApp();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email] = useState(user?.email || '');

  const handleSave = async (e) => {
    e.preventDefault();
    await updateProfileUser({ name, phone });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 md:pt-8 space-y-6">
      <div className="bg-white rounded-3xl border border-sand p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-terracotta-soft text-terracotta flex items-center justify-center text-2xl font-extrabold">
            {(user?.name || 'D')[0]}
          </div>
          <div>
            <h1 className="text-[22px] font-extrabold text-espresso">{user?.name}</h1>
            <p className="text-[13px] text-cocoa">{user?.email} · {user?.phone}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-espresso text-white text-[12.5px] font-bold hover:bg-espresso-soft transition"
          >
            <ShieldCheck className="w-4 h-4" /> Admin Panel
          </Link>
          <Link
            to="/login"
            onClick={() => logoutUser()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-cream-deep text-espresso text-[12.5px] font-bold hover:bg-sand transition"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </Link>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <Link to="/orders" className="bg-white rounded-2xl border border-sand p-4 shadow-card hover:border-terracotta transition">
          <ShoppingBag className="w-5 h-5 text-terracotta mb-2" />
          <div className="text-2xl font-extrabold text-espresso tabular-nums">{orders.length}</div>
          <div className="text-[12px] text-cocoa font-semibold flex items-center justify-between">
            Orders <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>
        <Link to="/reservations" className="bg-white rounded-2xl border border-sand p-4 shadow-card hover:border-terracotta transition">
          <CalendarClock className="w-5 h-5 text-terracotta mb-2" />
          <div className="text-2xl font-extrabold text-espresso tabular-nums">{reservations.length}</div>
          <div className="text-[12px] text-cocoa font-semibold flex items-center justify-between">
            Bookings <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>
        <div className="col-span-2 sm:col-span-1 bg-white rounded-2xl border border-sand p-4 shadow-card">
          <MapPin className="w-5 h-5 text-terracotta mb-2" />
          <div className="text-2xl font-extrabold text-espresso tabular-nums">{addresses.length}</div>
          <div className="text-[12px] text-cocoa font-semibold">Saved Addresses</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <form onSubmit={handleSave} className="bg-white rounded-3xl border border-sand p-5 shadow-card space-y-4">
          <h2 className="font-bold text-[16px] text-espresso flex items-center gap-2">
            <User className="w-4 h-4 text-terracotta" /> Account Details
          </h2>
          <div className="space-y-3">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-sand text-[13.5px] focus:outline-none focus:border-terracotta"
            />
            <input
              value={email}
              disabled
              placeholder="Email Address"
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream-deep border border-sand text-[13.5px] text-cocoa cursor-not-allowed"
            />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone Number"
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-sand text-[13.5px] focus:outline-none focus:border-terracotta"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-full bg-terracotta hover:bg-terracotta-hover text-white font-semibold text-[13.5px]"
          >
            Save Changes
          </button>
        </form>

        <div className="bg-white rounded-3xl border border-sand p-5 shadow-card space-y-3">
          <h2 className="font-bold text-[16px] text-espresso flex items-center gap-2">
            <MapPin className="w-4 h-4 text-terracotta" /> Saved Delivery Addresses
          </h2>
          <div className="space-y-2.5">
            {addresses.map((addr) => (
              <div key={addr.id} className="p-3.5 rounded-2xl bg-cream border border-sand">
                <div className="text-[13px] font-bold text-espresso">{addr.label}</div>
                <p className="text-[12.5px] text-cocoa mt-0.5">
                  {addr.street}, {addr.city} - {addr.pincode}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
