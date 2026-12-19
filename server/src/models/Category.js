import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    shortLabel: { type: String, trim: true, maxlength: 30 },
    icon: { type: String, default: 'Flame' },
    description: { type: String, trim: true, default: '', maxlength: 220 },
    image: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

categorySchema.index({ isActive: 1, displayOrder: 1 });

export const Category = mongoose.model('Category', categorySchema);
