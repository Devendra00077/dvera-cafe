import mongoose from 'mongoose';

const orderItemSnapshotSchema = new mongoose.Schema(
  {
    foodItem: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodItem', required: true },
    name: { type: String, required: true },
    image: { type: String, default: '' },
    isVeg: { type: Boolean, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true, min: 0 },
    note: { type: String, default: '' },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reason: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: { type: [orderItemSnapshotSchema], required: true },
    fulfillmentType: { type: String, enum: ['DELIVERY', 'PICKUP'], required: true },
    deliveryAddress: {
      fullName: String,
      phone: String,
      street: String,
      landmark: String,
      city: String,
      state: String,
      pincode: String,
    },
    pricing: {
      subtotal: { type: Number, required: true, min: 0 },
      discountAmount: { type: Number, default: 0, min: 0 },
      couponCode: { type: String, default: '' },
      taxAmount: { type: Number, required: true, min: 0 },
      deliveryCharge: { type: Number, default: 0, min: 0 },
      grandTotal: { type: Number, required: true, min: 0 },
    },
    payment: {
      method: { type: String, enum: ['RAZORPAY', 'COD'], required: true },
      status: {
        type: String,
        enum: ['Pending', 'Paid', 'Failed', 'Refunded'],
        default: 'Pending',
      },
      razorpayOrderId: { type: String, sparse: true, unique: true },
      razorpayPaymentId: { type: String, sparse: true, unique: true },
      razorpaySignatureVerified: { type: Boolean, default: false },
      paidAt: { type: Date },
      refundId: { type: String },
    },
    status: {
      type: String,
      enum: [
        'Pending',
        'Accepted',
        'Preparing',
        'Ready',
        'Out for Delivery',
        'Delivered',
        'Cancelled',
      ],
      default: 'Pending',
      index: true,
    },
    statusHistory: { type: [statusHistorySchema], default: [] },
    estimatedMinutes: { type: Number, default: 25 },
    customerNote: { type: String, trim: true, default: '', maxlength: 250 },
    rejectionReason: { type: String, trim: true, default: '' },
    cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

export const Order = mongoose.model('Order', orderSchema);
