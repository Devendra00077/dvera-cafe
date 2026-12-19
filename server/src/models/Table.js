import mongoose from 'mongoose';

const tableSchema = new mongoose.Schema(
  {
    tableNumber: { type: String, required: true, unique: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    minCapacity: { type: Number, required: true, min: 1, default: 1 },
    maxCapacity: { type: Number, required: true, min: 1 },
    zone: {
      type: String,
      enum: ['Indoor', 'Outdoor', 'Window', 'Rooftop'],
      default: 'Indoor',
    },
    isActive: { type: Boolean, default: true },
    notes: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

tableSchema.index({ isActive: 1, maxCapacity: 1 });

export const Table = mongoose.model('Table', tableSchema);
