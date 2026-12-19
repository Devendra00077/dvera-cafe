import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Tag,
  MapPin,
  ShoppingBag,
  ArrowRight,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/formatters';
import VegBadge from '../../components/ui/VegBadge';

export default function CartPage() {
  const {
    cartDetails,
    updateCartQty,
    removeFromCart,
    clearCart,
    fulfillmentType,
    setFulfillmentType,
    pricing,
    applyCoupon,
    removeCoupon,
    appliedCouponCode,
    coupons,
    settings,
  } = useApp();

  const [couponInput, setCouponInput] = useState(appliedCouponCode || '');
  const navigate = useNavigate();

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    applyCoupon(couponInput);
  };

  if (cartDetails.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-20 h-20 rounded-3xl bg-cream-deep text-terracotta mx-auto flex items-center justify-center">
          <ShoppingCart className="w-9 h-9" />
        </div>
        <h1 className="text-2xl font-extrabold text-espresso">Your cart feels light!</h1>
        <p className="text-[14px] text-cocoa">
          Add our creamy Cold Coffee, crispy Peri Peri Fries, or spicy Paneer Burger to get started.
        </p>
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-terracotta text-white font-semibold text-[14px] shadow-pill hover:bg-terracotta-hover transition"
        >
          Browse Menu <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 md:pt-8 space-y-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-[26px] md:text-[32px] font-extrabold text-espresso">Your Cart</h1>
          <p className="text-[13.5px] text-cocoa">
            {cartDetails.reduce((s, i) => s + i.quantity, 0)} items selected
          </p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-[12.5px] font-semibold text-chili hover:underline"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Items & Fulfillment */}
        <div className="lg:col-span-2 space-y-4">
          {/* Delivery vs Pickup Switch */}
          <div className="bg-white rounded-2xl border border-sand p-2 grid grid-cols-2 gap-2 shadow-card">
            <button
              type="button"
              onClick={() => setFulfillmentType('DELIVERY')}
              className={`py-3 rounded-xl text-[13.5px] font-bold flex items-center justify-center gap-2 transition ${
                fulfillmentType === 'DELIVERY'
                  ? 'bg-terracotta text-white shadow-sm'
                  : 'text-espresso hover:bg-cream'
              }`}
            >
              <MapPin className="w-4 h-4" /> Home Delivery
            </button>
            <button
              type="button"
              onClick={() => setFulfillmentType('PICKUP')}
              className={`py-3 rounded-xl text-[13.5px] font-bold flex items-center justify-center gap-2 transition ${
                fulfillmentType === 'PICKUP'
                  ? 'bg-terracotta text-white shadow-sm'
                  : 'text-espresso hover:bg-cream'
              }`}
            >
              <ShoppingBag className="w-4 h-4" /> Cafe Pickup
            </button>
          </div>

          {fulfillmentType === 'DELIVERY' && pricing.subtotal < settings.freeDeliveryAbove && (
            <div className="px-4 py-2.5 rounded-2xl bg-terracotta-soft border border-terracotta/20 text-[12.5px] font-semibold text-terracotta">
              Add {formatCurrency(settings.freeDeliveryAbove - pricing.subtotal)} more for FREE delivery!
            </div>
          )}

          {/* Items list */}
          <div className="bg-white rounded-3xl border border-sand shadow-card divide-y divide-sand/70 overflow-hidden">
            {cartDetails.map((item) => (
              <div key={item.id} className="p-4 flex items-center gap-3.5 sm:gap-4">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 rounded-2xl object-cover bg-cream-soft shrink-0 border border-sand/60"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <VegBadge isVeg={item.isVeg} />
                    <h3 className="font-bold text-[14.5px] text-espresso truncate">{item.name}</h3>
                  </div>
                  <p className="text-[12px] text-cocoa mt-0.5 truncate">{item.description}</p>
                  {item.note && (
                    <p className="text-[11px] text-terracotta mt-1 italic">Note: {item.note}</p>
                  )}
                  <div className="mt-2 font-bold text-terracotta text-[14px] tabular-nums">
                    {formatCurrency(item.lineTotal)}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="text-cocoa hover:text-chili transition p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <div className="inline-flex items-center gap-1 bg-cream-deep rounded-full p-1">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.id, -1)}
                      className="w-7 h-7 rounded-full bg-white text-espresso shadow-sm flex items-center justify-center"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-7 text-center text-[13px] font-bold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.id, 1)}
                      className="w-7 h-7 rounded-full bg-terracotta text-white shadow-sm flex items-center justify-center"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Link
            to="/menu"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-terracotta hover:underline"
          >
            + Add more dishes
          </Link>
        </div>

        {/* Right: Coupon + Bill Summary */}
        <div className="space-y-4">
          {/* Coupon Box */}
          <div className="bg-white rounded-3xl border border-sand p-5 shadow-card space-y-3">
            <h2 className="font-bold text-[15px] text-espresso flex items-center gap-2">
              <Tag className="w-4 h-4 text-terracotta" /> Apply Coupon
            </h2>

            {pricing.couponCode ? (
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-herb-soft border border-herb/30">
                <div>
                  <span className="text-[13px] font-extrabold text-herb">{pricing.couponCode}</span>
                  <p className="text-[11px] text-herb/90">
                    Saving {formatCurrency(pricing.discountAmount)} on this order
                  </p>
                </div>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="w-7 h-7 rounded-full bg-white text-herb flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter code (e.g. DVERA20)"
                  className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-cream border border-sand text-[13px] font-semibold uppercase placeholder:normal-case placeholder:font-normal focus:outline-none focus:border-terracotta"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-espresso text-white font-semibold text-[13px] hover:bg-espresso-soft shrink-0"
                >
                  Apply
                </button>
              </form>
            )}

            {pricing.couponError && (
              <p className="text-[11.5px] font-medium text-chili">{pricing.couponError}</p>
            )}

            <div className="flex flex-wrap gap-1.5 pt-1">
              {coupons.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => {
                    setCouponInput(c.code);
                    applyCoupon(c.code);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-cream-deep hover:bg-terracotta-soft text-espresso hover:text-terracotta text-[11px] font-bold transition"
                >
                  {c.code}
                </button>
              ))}
            </div>
          </div>

          {/* Bill Summary */}
          <div className="bg-white rounded-3xl border border-sand p-5 shadow-card space-y-3">
            <h2 className="font-bold text-[15px] text-espresso">Bill Summary</h2>
            <div className="space-y-2 text-[13.5px]">
              <div className="flex justify-between text-cocoa">
                <span>Item Subtotal</span>
                <span className="font-semibold text-espresso tabular-nums">
                  {formatCurrency(pricing.subtotal)}
                </span>
              </div>
              {pricing.discountAmount > 0 && (
                <div className="flex justify-between text-herb font-semibold">
                  <span>Coupon Discount ({pricing.couponCode})</span>
                  <span className="tabular-nums">− {formatCurrency(pricing.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-cocoa">
                <span>GST ({settings.taxPercent}%)</span>
                <span className="font-semibold text-espresso tabular-nums">
                  {formatCurrency(pricing.taxAmount)}
                </span>
              </div>
              <div className="flex justify-between text-cocoa">
                <span>Delivery Fee</span>
                <span className="font-semibold text-espresso tabular-nums">
                  {pricing.deliveryCharge === 0 ? (
                    <span className="text-herb">FREE</span>
                  ) : (
                    formatCurrency(pricing.deliveryCharge)
                  )}
                </span>
              </div>
              <div className="pt-3 border-t border-sand flex justify-between items-center text-[16px] font-extrabold text-espresso">
                <span>To Pay</span>
                <span className="text-terracotta tabular-nums">
                  {formatCurrency(pricing.grandTotal)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full h-12 rounded-full bg-terracotta hover:bg-terracotta-hover text-white font-bold text-[14.5px] shadow-pill flex items-center justify-center gap-2 transition active:scale-[0.98]"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
