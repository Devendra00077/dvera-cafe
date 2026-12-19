import React, { useState } from 'react';
import { X, MapPin, ShoppingBag, Check, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function LocationModal() {
  const {
    locationModalOpen,
    setLocationModalOpen,
    fulfillmentType,
    setFulfillmentType,
    addresses,
    selectedAddressId,
    setSelectedAddressId,
    addAddress,
    settings,
  } = useApp();

  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    label: 'Home',
    street: '',
    city: 'Indore',
    pincode: '',
  });

  if (!locationModalOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.street.trim() || !form.pincode.trim()) return;
    addAddress(form);
    setForm({ label: 'Home', street: '', city: 'Indore', pincode: '' });
    setShowAdd(false);
    setLocationModalOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-[85] flex items-end sm:items-center justify-center bg-espresso/50 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={() => setLocationModalOpen(false)}
    >
      <div
        className="w-full max-w-md bg-cream rounded-t-3xl sm:rounded-3xl p-5 border border-sand shadow-card-hover space-y-4 animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-[17px] font-bold text-espresso">Order Preference</h3>
          <button
            type="button"
            onClick={() => setLocationModalOpen(false)}
            className="w-8 h-8 rounded-full bg-cream-deep flex items-center justify-center text-espresso"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Toggle Delivery vs Pickup */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-cream-deep">
          <button
            type="button"
            onClick={() => setFulfillmentType('DELIVERY')}
            className={`py-2.5 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 transition ${
              fulfillmentType === 'DELIVERY'
                ? 'bg-white text-terracotta shadow-sm'
                : 'text-cocoa'
            }`}
          >
            <MapPin className="w-4 h-4" /> Delivery
          </button>
          <button
            type="button"
            onClick={() => setFulfillmentType('PICKUP')}
            className={`py-2.5 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 transition ${
              fulfillmentType === 'PICKUP'
                ? 'bg-white text-terracotta shadow-sm'
                : 'text-cocoa'
            }`}
          >
            <ShoppingBag className="w-4 h-4" /> Pickup
          </button>
        </div>

        {fulfillmentType === 'PICKUP' ? (
          <div className="p-4 rounded-2xl bg-white border border-sand space-y-2">
            <p className="text-[12px] font-bold uppercase tracking-wider text-terracotta">
              Pickup From Cafe
            </p>
            <p className="text-[14px] font-semibold text-espresso">
              D&apos;VERA CAFE — {settings.shortAddress}
            </p>
            <p className="text-[12.5px] text-cocoa">{settings.address}</p>
            <p className="text-[12px] text-herb font-semibold">Ready in ~15–20 mins · No delivery fee</p>
            <button
              type="button"
              onClick={() => setLocationModalOpen(false)}
              className="mt-2 w-full py-2.5 rounded-full bg-espresso text-cream font-semibold text-[13px]"
            >
              Confirm Pickup
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {addresses.map((addr) => {
              const active = addr.id === selectedAddressId;
              return (
                <button
                  key={addr.id}
                  type="button"
                  onClick={() => {
                    setSelectedAddressId(addr.id);
                    setLocationModalOpen(false);
                  }}
                  className={`w-full text-left p-3.5 rounded-2xl border transition flex items-start gap-3 ${
                    active
                      ? 'bg-white border-terracotta shadow-sm'
                      : 'bg-cream-soft border-sand hover:bg-white'
                  }`}
                >
                  <MapPin
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      active ? 'text-terracotta' : 'text-cocoa'
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-bold text-espresso">{addr.label}</div>
                    <div className="text-[12px] text-cocoa line-clamp-2">
                      {addr.street}, {addr.city} - {addr.pincode}
                    </div>
                  </div>
                  {active && <Check className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />}
                </button>
              );
            })}

            {!showAdd ? (
              <button
                type="button"
                onClick={() => setShowAdd(true)}
                className="w-full py-2.5 rounded-full border border-dashed border-terracotta/60 text-terracotta font-semibold text-[13px] flex items-center justify-center gap-1.5 hover:bg-terracotta-soft transition"
              >
                <Plus className="w-4 h-4" /> Add New Address
              </button>
            ) : (
              <form onSubmit={handleSave} className="space-y-2.5 p-3.5 rounded-2xl bg-white border border-sand">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    value={form.label}
                    onChange={(e) => setForm({ ...form, label: e.target.value })}
                    placeholder="Label (Home/Work)"
                    className="px-3 py-2 rounded-xl bg-cream border border-sand text-[13px] focus:outline-none focus:border-terracotta"
                  />
                  <input
                    required
                    value={form.pincode}
                    onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                    placeholder="Pincode"
                    className="px-3 py-2 rounded-xl bg-cream border border-sand text-[13px] focus:outline-none focus:border-terracotta"
                  />
                </div>
                <input
                  required
                  value={form.street}
                  onChange={(e) => setForm({ ...form, street: e.target.value })}
                  placeholder="House no., street, landmark"
                  className="w-full px-3 py-2 rounded-xl bg-cream border border-sand text-[13px] focus:outline-none focus:border-terracotta"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-full bg-terracotta text-white font-semibold text-[13px]"
                >
                  Save & Select Address
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
