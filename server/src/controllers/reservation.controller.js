import { Table } from '../models/Table.js';
import { Reservation } from '../models/Reservation.js';
import { CafeSettings } from '../models/CafeSettings.js';
import { generateBookingNumber } from '../utils/generateIds.js';
import {
  buildSlotDate,
  isDateWithinBookingWindow,
  slotsOverlap,
  canCancelBeforeCutoff,
} from '../utils/slotUtils.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';
import { sendReservationConfirmationEmail } from '../services/email.service.js';

async function getBookingConfig() {
  const settings = await CafeSettings.findOne({ key: 'singleton' }).lean();
  return (
    settings || {
      autoApproveReservations: true,
      maxAdvanceBookingDays: 30,
      cancelCutoffMins: 120,
      lunchSlots: [
        { start: '12:00', end: '13:30', label: '12:00 PM' },
        { start: '12:30', end: '14:00', label: '12:30 PM' },
        { start: '13:00', end: '14:30', label: '1:00 PM' },
        { start: '13:30', end: '15:00', label: '1:30 PM' },
        { start: '14:00', end: '15:30', label: '2:00 PM' },
      ],
      dinnerSlots: [
        { start: '18:30', end: '20:00', label: '6:30 PM' },
        { start: '19:00', end: '20:30', label: '7:00 PM' },
        { start: '19:30', end: '21:00', label: '7:30 PM' },
        { start: '20:00', end: '21:30', label: '8:00 PM' },
        { start: '20:30', end: '22:00', label: '8:30 PM' },
        { start: '21:00', end: '22:30', label: '9:00 PM' },
      ],
    }
  );
}

export const checkAvailability = asyncHandler(async (req, res) => {
  const { date, session, guests, slotStart } = req.query;
  const config = await getBookingConfig();

  const windowCheck = isDateWithinBookingWindow(date, config.maxAdvanceBookingDays);
  if (!windowCheck.ok) {
    throw new ApiError(400, windowCheck.reason, 'DATE_OUT_OF_RANGE');
  }

  const slots = session === 'LUNCH' ? config.lunchSlots : config.dinnerSlots;
  const [tables, activeReservations] = await Promise.all([
    Table.find({ isActive: true }).sort({ tableNumber: 1 }).lean(),
    Reservation.find({
      date,
      status: { $in: ['Pending', 'Confirmed'] },
    }).lean(),
  ]);

  const slotSummaries = slots.map((slot) => {
    const startAt = buildSlotDate(date, slot.start);
    const endAt = buildSlotDate(date, slot.end);
    const isPastSlot = startAt.getTime() < Date.now();

    const evaluatedTables = tables.map((table) => {
      const hasOverlap = activeReservations.some(
        (r) =>
          r.table.toString() === table._id.toString() &&
          slotsOverlap(r.startAt, r.endAt, startAt, endAt)
      );
      const fitsParty = table.maxCapacity >= guests;
      return {
        id: table._id,
        tableNumber: table.tableNumber,
        name: table.name,
        minCapacity: table.minCapacity,
        maxCapacity: table.maxCapacity,
        zone: table.zone,
        isBooked: hasOverlap,
        fitsParty,
        isEligible: !isPastSlot && fitsParty && !hasOverlap,
      };
    });

    return {
      ...slot,
      isPastSlot,
      availableCount: evaluatedTables.filter((t) => t.isEligible).length,
      tables: evaluatedTables,
    };
  });

  const selectedSlot = slotStart
    ? slotSummaries.find((s) => s.start === slotStart) || null
    : slotSummaries[0] || null;

  return sendSuccess(res, 200, 'Table availability fetched', {
    date,
    session,
    guests,
    slots: slotSummaries,
    selectedSlot,
  });
});

export const createReservation = asyncHandler(async (req, res) => {
  const { tableId, date, session, slotStart, guests, guestName, guestPhone, specialRequests } =
    req.body;
  const config = await getBookingConfig();

  const windowCheck = isDateWithinBookingWindow(date, config.maxAdvanceBookingDays);
  if (!windowCheck.ok) {
    throw new ApiError(400, windowCheck.reason, 'DATE_OUT_OF_RANGE');
  }

  const slots = session === 'LUNCH' ? config.lunchSlots : config.dinnerSlots;
  const slot = slots.find((s) => s.start === slotStart);
  if (!slot) {
    throw new ApiError(400, `Invalid ${session} slot: ${slotStart}`, 'INVALID_SLOT');
  }

  const startAt = buildSlotDate(date, slot.start);
  const endAt = buildSlotDate(date, slot.end);
  if (startAt.getTime() < Date.now()) {
    throw new ApiError(400, 'Cannot reserve a time slot that has already passed', 'SLOT_PASSED');
  }

  const table = await Table.findOne({ _id: tableId, isActive: true });
  if (!table) {
    throw new ApiError(404, 'Selected table is not available', 'TABLE_NOT_FOUND');
  }
  if (table.maxCapacity < guests) {
    throw new ApiError(
      400,
      `Table ${table.tableNumber} accommodates up to ${table.maxCapacity} guests`,
      'CAPACITY_EXCEEDED'
    );
  }

  // Overlap check (paired with DB partial unique compound index on { table, date, slotStart })
  const conflict = await Reservation.findOne({
    table: table._id,
    date,
    status: { $in: ['Pending', 'Confirmed'] },
    startAt: { $lt: endAt },
    endAt: { $gt: startAt },
  });
  if (conflict) {
    throw new ApiError(
      409,
      `Table ${table.tableNumber} was just booked for an overlapping time slot. Please choose another table.`,
      'TABLE_CONFLICT'
    );
  }

  const initialStatus = config.autoApproveReservations ? 'Confirmed' : 'Pending';
  const bookingNumber = generateBookingNumber();

  try {
    const reservation = await Reservation.create({
      bookingNumber,
      user: req.user._id,
      table: table._id,
      date,
      session,
      slotStart: slot.start,
      slotEnd: slot.end,
      startAt,
      endAt,
      guests,
      guestSnapshot: {
        name: guestName || req.user.name,
        email: req.user.email,
        phone: guestPhone || req.user.phone,
      },
      specialRequests,
      status: initialStatus,
      statusHistory: [
        { status: initialStatus, changedBy: req.user._id, note: 'Reservation created' },
      ],
    });

    await reservation.populate('table', 'tableNumber name zone maxCapacity');
    sendReservationConfirmationEmail(req.user.email, reservation).catch(() => {});
    return sendSuccess(res, 201, `Table ${table.tableNumber} reserved (${bookingNumber})`, {
      reservation,
    });
  } catch (err) {
    if (err.code === 11000) {
      throw new ApiError(
        409,
        `Table ${table.tableNumber} was just booked for ${slot.label}. Please refresh availability.`,
        'TABLE_CONFLICT'
      );
    }
    throw err;
  }
});

export const getMyReservations = asyncHandler(async (req, res) => {
  const reservations = await Reservation.find({ user: req.user._id })
    .populate('table', 'tableNumber name zone maxCapacity')
    .sort({ startAt: -1 })
    .lean();
  return sendSuccess(res, 200, 'Reservations fetched', { reservations });
});

export const cancelMyReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findOne({
    bookingNumber: req.params.bookingNumber,
    user: req.user._id,
  });
  if (!reservation) {
    throw new ApiError(404, 'Reservation not found', 'RESERVATION_NOT_FOUND');
  }
  if (!['Pending', 'Confirmed'].includes(reservation.status)) {
    throw new ApiError(
      400,
      `Reservations in '${reservation.status}' status cannot be cancelled`,
      'CANNOT_CANCEL'
    );
  }

  const config = await getBookingConfig();
  if (!canCancelBeforeCutoff(reservation.startAt, config.cancelCutoffMins)) {
    throw new ApiError(
      400,
      `Online cancellation closes ${config.cancelCutoffMins} minutes before the booking slot. Please call D’VERA Cafe.`,
      'CUTOFF_PASSED'
    );
  }

  reservation.status = 'Cancelled';
  reservation.cancelledBy = req.user._id;
  reservation.cancelReason = req.body.reason;
  reservation.statusHistory.push({
    status: 'Cancelled',
    changedBy: req.user._id,
    note: req.body.reason,
  });
  await reservation.save();

  return sendSuccess(res, 200, 'Reservation cancelled', { reservation });
});

// --- Admin Reservations & Floor View ---
export const listReservationsAdmin = asyncHandler(async (req, res) => {
  const { date, session, status } = req.query;
  const filter = {};
  if (date) filter.date = date;
  if (session) filter.session = session;
  if (status && status !== 'All') filter.status = status;

  const reservations = await Reservation.find(filter)
    .populate('table', 'tableNumber name zone maxCapacity')
    .populate('user', 'name email phone')
    .sort({ date: -1, slotStart: 1 })
    .lean();
  return sendSuccess(res, 200, 'Reservations fetched', { reservations });
});

export const updateReservationStatusAdmin = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) {
    throw new ApiError(404, 'Reservation not found', 'RESERVATION_NOT_FOUND');
  }

  reservation.status = status;
  if (status === 'Cancelled') {
    reservation.cancelledBy = req.user._id;
    reservation.cancelReason = note || 'Cancelled by admin';
  }
  reservation.statusHistory.push({
    status,
    changedBy: req.user._id,
    note: note || `Updated to ${status}`,
  });
  await reservation.save();

  return sendSuccess(res, 200, `Reservation updated to ${status}`, { reservation });
});

export const getTableFloorStatusAdmin = asyncHandler(async (req, res) => {
  const { date, slotStart } = req.query;
  const tables = await Table.find().sort({ tableNumber: 1 }).lean();
  const filter = { status: { $in: ['Pending', 'Confirmed'] } };
  if (date) filter.date = date;
  if (slotStart) filter.slotStart = slotStart;

  const bookings = await Reservation.find(filter)
    .populate('user', 'name phone')
    .lean();
  const byTable = new Map(bookings.map((b) => [b.table.toString(), b]));

  const statusList = tables.map((t) => ({
    ...t,
    currentBooking: byTable.get(t._id.toString()) || null,
  }));
  return sendSuccess(res, 200, 'Table floor status fetched', { tables: statusList });
});
