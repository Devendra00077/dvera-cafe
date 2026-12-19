import mongoose from 'mongoose';

const reservationSchema = new mongoose.Schema(
  {
    bookingNumber: { type: String, required: true, unique: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    table: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', required: true, index: true },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    session: { type: String, enum: ['LUNCH', 'DINNER'], required: true },
    slotStart: { type: String, required: true, match: /^\d{2}:\d{2}$/ },
    slotEnd: { type: String, required: true, match: /^\d{2}:\d{2}$/ },
    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true },
    guests: { type: Number, required: true, min: 1, max: 20 },
    guestSnapshot: {
      name: { type: String, required: true },
      email: { type: String, default: '' },
      phone: { type: String, required: true },
    },
    specialRequests: { type: String, trim: true, default: '', maxlength: 300 },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled'],
      default: 'Confirmed',
      index: true,
    },
    statusHistory: {
      type: [
        {
          status: String,
          changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
          note: String,
          timestamp: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
    cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    cancelReason: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

// Guarantees database-level prevention of double-booking the same table for the same slot
reservationSchema.index(
  { table: 1, date: 1, slotStart: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ['Pending', 'Confirmed'] } },
  }
);
reservationSchema.index({ date: 1, session: 1, status: 1 });
reservationSchema.index({ user: 1, startAt: -1 });

export const Reservation = mongoose.model('Reservation', reservationSchema);
