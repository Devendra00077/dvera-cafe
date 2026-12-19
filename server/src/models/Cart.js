import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema(
  {
    foodItem: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodItem', required: true },
    quantity: { type: Number, required: true, min: 1, max: 50 },
    note: { type: String, trim: true, default: '', maxlength: 200 },
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: { type: [cartItemSchema], default: [] },
    appliedCouponCode: { type: String, trim: true, uppercase: true, default: '' },
  },
  { timestamps: true }
);

export const Cart = mongoose.model('Cart', cartSchema);
