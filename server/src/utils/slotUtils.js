// Cafe operates in Asia/Kolkata (+05:30) — Vijay Nagar, Indore, Madhya Pradesh
const IST_OFFSET = '+05:30';

export function getTodayDateIST() {
  const now = new Date();
  const istMs = now.getTime() + 5.5 * 60 * 60 * 1000;
  return new Date(istMs).toISOString().slice(0, 10);
}

export function buildSlotDate(dateStr, timeHHmm) {
  return new Date(`${dateStr}T${timeHHmm}:00${IST_OFFSET}`);
}

export function isDateWithinBookingWindow(dateStr, maxAdvanceDays = 30) {
  const todayStr = getTodayDateIST();
  if (dateStr < todayStr) return { ok: false, reason: 'Cannot book a table in the past' };

  const today = new Date(`${todayStr}T00:00:00${IST_OFFSET}`);
  const target = new Date(`${dateStr}T00:00:00${IST_OFFSET}`);
  const diffDays = Math.round((target - today) / (24 * 60 * 60 * 1000));
  if (diffDays > maxAdvanceDays) {
    return {
      ok: false,
      reason: `Reservations can only be made up to ${maxAdvanceDays} days in advance`,
    };
  }
  return { ok: true };
}

export function slotsOverlap(startA, endA, startB, endB) {
  return startA < endB && endA > startB;
}

export function canCancelBeforeCutoff(startAt, cancelCutoffMins = 120) {
  const minsRemaining = (new Date(startAt).getTime() - Date.now()) / (60 * 1000);
  return minsRemaining >= cancelCutoffMins;
}
