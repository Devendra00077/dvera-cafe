import crypto from 'crypto';

function dateStamp() {
  return new Date().toISOString().slice(0, 10).replace(/-/g, '');
}

export function generateOrderNumber() {
  const rand = crypto.randomInt(1000, 9999);
  return `DV-${dateStamp()}-${rand}`;
}

export function generateBookingNumber() {
  const rand = crypto.randomInt(100, 999);
  return `TBL-${dateStamp()}-${rand}`;
}
