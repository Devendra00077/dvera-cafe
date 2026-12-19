import React from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  ChefHat,
  PackageCheck,
  Bike,
  XCircle,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency, ORDER_STATUS_META } from '../../utils/formatters';

const DELIVERY_STEPS = ['Pending', 'Accepted', 'Preparing', 'Ready', 'Out for Delivery', 'Delivered'];
const PICKUP_STEPS = ['Pending', 'Accepted', 'Preparing', 'Ready', 'Delivered'];

const STEP_ICON = {
  Pending: Clock,
  Accepted: CheckCircle2,
  Preparing: ChefHat,
  Ready: PackageCheck,
  'Out for Delivery': Bike,
  Delivered: CheckCircle2,
};

export default function OrdersPage() {
  const { orders, updateOrderStatus, addToCart, showToast } = useApp();
  const [searchParams] = useSearchParams();
  const highlight = searchParams.get('highlight');

  const handleReorder = (order) => {
    order.items.forEach((item) => addToCart(item.id, item.quantity));
    showToast('Items added back to your cart!');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 md:pt-8 space-y-6">
      <div>
        <h1 className="text-[26px] md:text-[32px] font-extrabold text-espresso">Your Orders</h1>
        <p className="text-[13.5px] text-cocoa">Track live order progress or reorder your favorites</p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-sand p-12 text-center space-y-3">
          <p className="font-bold text-espresso text-lg">No orders yet</p>
          <Link
            to="/menu"
            className="inline-flex px-6 py-2.5 rounded-full bg-terracotta text-white font-semibold text-[13.5px]"
          >
            Order Something Delicious
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const steps = order.fulfillmentType === 'PICKUP' ? PICKUP_STEPS : DELIVERY_STEPS;
            const currentIdx = steps.indexOf(order.status);
            const meta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.Pending;
            const isHighlighted = highlight === order.orderNumber;

            return (
              <div
                key={order.orderNumber}
                className={`bg-white rounded-3xl border p-5 shadow-card space-y-4 transition ${
                  isHighlighted ? 'border-terracotta ring-2 ring-terracotta/20' : 'border-sand'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-extrabold text-[15px] text-espresso tabular-nums">
                        {order.orderNumber}
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-cream-deep text-cocoa">
                        {order.fulfillmentType}
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-cream text-espresso border border-sand">
                        {order.paymentMethod} · {order.paymentStatus}
                      </span>
                    </div>
                    <p className="text-[12px] text-cocoa mt-0.5">{order.createdAt}</p>
                  </div>

                  <div className="text-right">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-bold border ${meta.color}`}
                    >
                      <span className={`w-2 h-2 rounded-full ${meta.dot}`} />
                      {order.status}
                    </span>
                    <p className="font-extrabold text-terracotta text-[16px] tabular-nums mt-1">
                      {formatCurrency(order.pricing.grandTotal)}
                    </p>
                  </div>
                </div>

                {/* Live Status Stepper */}
                {order.status !== 'Cancelled' ? (
                  <div className="overflow-x-auto no-scrollbar py-2">
                    <div className="flex items-center justify-between min-w-[460px] relative">
                      <div className="absolute left-4 right-4 top-4 h-1 bg-cream-deep rounded-full" />
                      <div
                        className="absolute left-4 top-4 h-1 bg-terracotta rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.max(0, (currentIdx / (steps.length - 1)) * 92)}%`,
                        }}
                      />
                      {steps.map((step, idx) => {
                        const Icon = STEP_ICON[step] || CheckCircle2;
                        const done = idx <= currentIdx;
                        return (
                          <div key={step} className="relative z-10 flex flex-col items-center gap-1.5">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center transition ${
                                done
                                  ? 'bg-terracotta text-white shadow-sm'
                                  : 'bg-cream-deep text-cocoa border border-sand'
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                            </div>
                            <span
                              className={`text-[10.5px] font-bold whitespace-nowrap ${
                                done ? 'text-espresso' : 'text-cocoa/70'
                              }`}
                            >
                              {step === 'Delivered' && order.fulfillmentType === 'PICKUP'
                                ? 'Picked Up'
                                : step}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-chili text-[12.5px] font-semibold flex items-center gap-2">
                    <XCircle className="w-4 h-4" /> This order was cancelled.
                  </div>
                )}

                {/* Items */}
                <div className="flex flex-wrap gap-2 pt-2 border-t border-sand/70">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-cream border border-sand text-[12.5px]"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-7 h-7 rounded-lg object-cover"
                      />
                      <span className="font-semibold text-espresso">
                        {item.quantity}× {item.name}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between flex-wrap gap-3 pt-1">
                  {order.deliveryAddress ? (
                    <p className="text-[12px] text-cocoa truncate max-w-md">
                      Deliver to: <span className="font-semibold text-espresso">{order.deliveryAddress}</span>
                    </p>
                  ) : (
                    <p className="text-[12px] text-cocoa">Cafe Pickup Order</p>
                  )}
                  <div className="flex items-center gap-2">
                    {order.status === 'Pending' && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.orderNumber, 'Cancelled')}
                        className="px-3.5 py-1.5 rounded-full border border-red-200 text-chili text-[12px] font-bold hover:bg-red-50"
                      >
                        Cancel Order
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleReorder(order)}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-espresso text-white text-[12px] font-bold hover:bg-espresso-soft"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reorder
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
