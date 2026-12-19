import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  MapPin,
  ShoppingBag,
  CreditCard,
  Banknote,
  ShieldCheck,
  ArrowLeft,
  Check,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/formatters';

export default function CheckoutPage() {
  const {
    cartDetails,
    fulfillmentType,
    setFulfillmentType,
    addresses,
    selectedAddressId,
    setSelectedAddressId,
    pricing,
    placeOrder,
    settings,
  } = useApp();

  const [paymentMethod, setPaymentMethod] = useState('RAZORPAY');
  const [customerNote, setCustomerNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  if (cartDetails.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-espresso">Nothing to checkout</h1>
        <Link
          to="/menu"
          className="inline-flex px-6 py-3 rounded-full bg-terracotta text-white font-semibold text-[14px]"
        >
          Explore Menu
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async () => {
    setSubmitting(true);
    const result = await placeOrder({ paymentMethod, customerNote });
    setSubmitting(false);
    if (result?.order) {
      navigate(`/orders?highlight=${result.order.orderNumber}`);
    } else if (result?.error === 'AUTH_REQUIRED') {
      navigate('/login');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 md:pt-8 space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to="/cart"
          className="w-10 h-10 rounded-full bg-white border border-sand flex items-center justify-center text-espresso hover:bg-cream-deep"
        >
          <ArrowLeft className="w-[18px] h-[18px]" />
        </Link>
        <div>
          <h1 className="text-[24px] md:text-[30px] font-extrabold text-espresso">Checkout</h1>
          <p className="text-[13px] text-cocoa">Confirm fulfillment, address &amp; payment method</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          {/* Step 1: Fulfillment & Address */}
          <div className="bg-white rounded-3xl border border-sand p-5 shadow-card space-y-4">
            <h2 className="font-bold text-[16px] text-espresso">1. Fulfillment Details</h2>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setFulfillmentType('DELIVERY')}
                className={`p-3.5 rounded-2xl border text-left transition flex items-center gap-3 ${
                  fulfillmentType === 'DELIVERY'
                    ? 'border-terracotta bg-terracotta-soft/50'
                    : 'border-sand hover:bg-cream'
                }`}
              >
                <MapPin className="w-5 h-5 text-terracotta shrink-0" />
                <div>
                  <div className="font-bold text-[13.5px] text-espresso">Delivery</div>
                  <div className="text-[11px] text-cocoa">~25–35 mins</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setFulfillmentType('PICKUP')}
                className={`p-3.5 rounded-2xl border text-left transition flex items-center gap-3 ${
                  fulfillmentType === 'PICKUP'
                    ? 'border-terracotta bg-terracotta-soft/50'
                    : 'border-sand hover:bg-cream'
                }`}
              >
                <ShoppingBag className="w-5 h-5 text-terracotta shrink-0" />
                <div>
                  <div className="font-bold text-[13.5px] text-espresso">Cafe Pickup</div>
                  <div className="text-[11px] text-cocoa">~15–20 mins</div>
                </div>
              </button>
            </div>

            {fulfillmentType === 'DELIVERY' ? (
              <div className="space-y-2.5">
                {addresses.map((addr) => {
                  const active = addr.id === selectedAddressId;
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`w-full text-left p-3.5 rounded-2xl border flex items-start justify-between gap-3 transition ${
                        active ? 'border-terracotta bg-cream-soft' : 'border-sand hover:bg-cream'
                      }`}
                    >
                      <div>
                        <span className="text-[12.5px] font-bold text-espresso">{addr.label}</span>
                        <p className="text-[12.5px] text-cocoa mt-0.5">
                          {addr.street}, {addr.city} - {addr.pincode}
                        </p>
                      </div>
                      {active && (
                        <span className="w-5 h-5 rounded-full bg-terracotta text-white flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-cream border border-sand">
                <p className="text-[13px] font-bold text-espresso">D&apos;VERA CAFE Pickup Counter</p>
                <p className="text-[12.5px] text-cocoa mt-0.5">{settings.address}</p>
              </div>
            )}

            <div>
              <label className="block text-[12px] font-semibold text-espresso mb-1.5">
                Delivery / Kitchen Instructions (optional)
              </label>
              <input
                type="text"
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder="e.g., Ring bell twice, include extra chili flakes..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-sand text-[13px] focus:outline-none focus:border-terracotta"
              />
            </div>
          </div>

          {/* Step 2: Payment Method */}
          <div className="bg-white rounded-3xl border border-sand p-5 shadow-card space-y-3.5">
            <h2 className="font-bold text-[16px] text-espresso">2. Payment Method</h2>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setPaymentMethod('RAZORPAY')}
                className={`w-full p-4 rounded-2xl border flex items-center justify-between transition ${
                  paymentMethod === 'RAZORPAY'
                    ? 'border-terracotta bg-terracotta-soft/45'
                    : 'border-sand hover:bg-cream'
                }`}
              >
                <div className="flex items-center gap-3 text-left">
                  <div className="w-10 h-10 rounded-xl bg-white text-terracotta flex items-center justify-center shadow-sm">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-[14px] text-espresso">
                      Pay Online (Razorpay / UPI / Cards)
                    </div>
                    <div className="text-[11.5px] text-cocoa">
                      Demo mode — verified instantly once backend connects
                    </div>
                  </div>
                </div>
                <span
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    paymentMethod === 'RAZORPAY' ? 'border-terracotta bg-terracotta' : 'border-sand-dark'
                  }`}
                >
                  {paymentMethod === 'RAZORPAY' && <Check className="w-3 h-3 text-white" />}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('COD')}
                className={`w-full p-4 rounded-2xl border flex items-center justify-between transition ${
                  paymentMethod === 'COD'
                    ? 'border-terracotta bg-terracotta-soft/45'
                    : 'border-sand hover:bg-cream'
                }`}
              >
                <div className="flex items-center gap-3 text-left">
                  <div className="w-10 h-10 rounded-xl bg-white text-herb flex items-center justify-center shadow-sm">
                    <Banknote className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-[14px] text-espresso">
                      Cash on {fulfillmentType === 'PICKUP' ? 'Pickup' : 'Delivery'}
                    </div>
                    <div className="text-[11.5px] text-cocoa">Pay with cash or UPI upon handover</div>
                  </div>
                </div>
                <span
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    paymentMethod === 'COD' ? 'border-terracotta bg-terracotta' : 'border-sand-dark'
                  }`}
                >
                  {paymentMethod === 'COD' && <Check className="w-3 h-3 text-white" />}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="bg-white rounded-3xl border border-sand p-5 shadow-card h-fit space-y-4">
          <h2 className="font-bold text-[16px] text-espresso">Order Summary</h2>
          <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
            {cartDetails.map((item) => (
              <div key={item.id} className="flex justify-between gap-2 text-[13px]">
                <span className="text-espresso truncate">
                  <span className="font-bold text-terracotta">{item.quantity}×</span> {item.name}
                </span>
                <span className="font-semibold text-espresso tabular-nums shrink-0">
                  {formatCurrency(item.lineTotal)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-sand space-y-2 text-[13px]">
            <div className="flex justify-between text-cocoa">
              <span>Subtotal</span>
              <span className="tabular-nums font-semibold text-espresso">
                {formatCurrency(pricing.subtotal)}
              </span>
            </div>
            {pricing.discountAmount > 0 && (
              <div className="flex justify-between text-herb font-semibold">
                <span>Discount ({pricing.couponCode})</span>
                <span className="tabular-nums">− {formatCurrency(pricing.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-cocoa">
              <span>GST ({settings.taxPercent}%)</span>
              <span className="tabular-nums font-semibold text-espresso">
                {formatCurrency(pricing.taxAmount)}
              </span>
            </div>
            <div className="flex justify-between text-cocoa">
              <span>Delivery</span>
              <span className="tabular-nums font-semibold text-espresso">
                {pricing.deliveryCharge === 0 ? (
                  <span className="text-herb">FREE</span>
                ) : (
                  formatCurrency(pricing.deliveryCharge)
                )}
              </span>
            </div>
            <div className="pt-3 border-t border-sand flex justify-between text-[16.5px] font-extrabold text-espresso">
              <span>Total</span>
              <span className="text-terracotta tabular-nums">
                {formatCurrency(pricing.grandTotal)}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handlePlaceOrder}
            className="w-full h-12 rounded-full bg-espresso hover:bg-espresso-soft disabled:opacity-60 text-white font-bold text-[14.5px] transition active:scale-[0.98]"
          >
            {submitting
              ? 'Placing Order...'
              : `Place Order · ${formatCurrency(pricing.grandTotal)}`}
          </button>

          <p className="text-[11px] text-cocoa flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-herb" /> Server-verified secure checkout flow
          </p>
        </div>
      </div>
    </div>
  );
}
