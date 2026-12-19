import mongoose from 'mongoose';

const foodItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true, maxlength: 160 },
    fullDescription: { type: String, trim: true, default: '', maxlength: 600 },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    categorySlug: { type: String, required: true, lowercase: true, trim: true, index: true },
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, min: 0 },
    image: {
      url: { type: String, required: true, trim: true },
      publicId: { type: String, default: '' },
    },
    isVeg: { type: Boolean, required: true, default: true, index: true },
    tags: { type: [String], default: [] },
    spiceLevel: { type: Number, min: 0, max: 3, default: 0 },
    prepTimeMins: { type: Number, min: 1, default: 12 },
    isAvailable: { type: Boolean, default: true, index: true },
    isBestseller: { type: Boolean, default: false, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    avgRating: { type: Number, min: 0, max: 5, default: 4.8 },
    reviewCount: { type: Number, min: 0, default: 0 },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

foodItemSchema.index({ name: 'text', description: 'text', fullDescription: 'text', tags: 'text' });
foodItemSchema.index({ category: 1, isVeg: 1, isAvailable: 1, isDeleted: 1 });

export const FoodItem = mongoose.model('FoodItem', foodItemSchema);
