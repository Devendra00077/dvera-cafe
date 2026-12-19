import mongoose from 'mongoose';

const slotSchema = new mongoose.Schema(
  {
    start: { type: String, required: true },
    end: { type: String, required: true },
    label: { type: String, required: true },
  },
  { _id: false }
);

const cafeSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'singleton', unique: true },
    name: { type: String, default: "D'VERA" },
    suffix: { type: String, default: 'CAFE' },
    tagline: { type: String, default: 'Crafted Brews. Bold Bites.' },
    address: { type: String, default: 'Vijay Nagar, Indore, Madhya Pradesh' },
    shortAddress: { type: String, default: 'Vijay Nagar, Indore' },
    phone: { type: String, default: '+91 8839903548' },
    email: { type: String, default: 'hello@dveracafe.in' },
    hours: { type: String, default: 'Daily · 9:00 AM – 11:30 PM' },
    isAcceptingOrders: { type: Boolean, default: true },
    taxPercent: { type: Number, default: 5, min: 0, max: 28 },
    deliveryFee: { type: Number, default: 40, min: 0 },
    freeDeliveryAbove: { type: Number, default: 499, min: 0 },
    minOrderAmount: { type: Number, default: 149, min: 0 },
    isPureVeg: { type: Boolean, default: false },
    autoApproveReservations: { type: Boolean, default: true },
    reservationDurationMins: { type: Number, default: 90, min: 30, max: 240 },
    maxAdvanceBookingDays: { type: Number, default: 30, min: 1, max: 90 },
    cancelCutoffMins: { type: Number, default: 120, min: 0 },
    serviceablePincodes: { type: [String], default: [] },
    lunchSlots: { type: [slotSchema], default: [] },
    dinnerSlots: { type: [slotSchema], default: [] },
  },
  { timestamps: true }
);

export const CafeSettings = mongoose.model('CafeSettings', cafeSettingsSchema);
