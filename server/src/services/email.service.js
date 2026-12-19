import { env } from '../config/env.js';
import { sendMail } from '../config/mailer.js';

function wrapEmail(title, bodyHtml) {
  return `
  <div style="font-family: 'Segoe UI', Arial, sans-serif; background:#FAF6EF; padding:24px; color:#261F18;">
    <div style="max-width:560px; margin:0 auto; background:#FFFFFF; border:1px solid #EAE0D2; border-radius:20px; overflow:hidden;">
      <div style="background:#DC4D24; padding:20px 24px; color:#FFFFFF;">
        <div style="font-size:20px; font-weight:800; letter-spacing:-0.02em;">D'VERA CAFE</div>
        <div style="font-size:12px; opacity:0.9;">Crafted Brews. Bold Bites. · Vijay Nagar, Indore</div>
      </div>
      <div style="padding:24px;">
        <h2 style="margin:0 0 12px; font-size:18px; color:#261F18;">${title}</h2>
        ${bodyHtml}
      </div>
      <div style="padding:14px 24px; background:#F2EBE0; font-size:11px; color:#6E6257; text-align:center;">
        Vijay Nagar, Indore, Madhya Pradesh · Daily 9:00 AM – 11:30 PM · +91 8839903548
      </div>
    </div>
  </div>`;
}

export async function sendPasswordResetEmail(to, rawToken) {
  const baseUrl = env.clientUrl.split(',')[0].trim();
  const resetUrl = `${baseUrl}/reset-password/${rawToken}`;
  const html = wrapEmail(
    'Reset your password',
    `<p style="font-size:14px; color:#6E6257; line-height:1.6;">
       We received a request to reset your D'VERA CAFE account password. This link expires in 30 minutes.
     </p>
     <p style="margin:20px 0;">
       <a href="${resetUrl}" style="display:inline-block; background:#261F18; color:#FFFFFF; padding:12px 24px; border-radius:999px; text-decoration:none; font-weight:700; font-size:14px;">
         Reset Password
       </a>
     </p>
     <p style="font-size:12px; color:#6E6257;">If you didn't request this, you can safely ignore this email.</p>`
  );
  return sendMail({ to, subject: "Reset your D'VERA CAFE password", html, text: resetUrl });
}

export async function sendOrderConfirmationEmail(to, order) {
  if (!to) return;
  const rows = order.items
    .map(
      (i) =>
        `<tr><td style="padding:6px 0; font-size:13px;">${i.quantity}× ${i.name}</td><td style="padding:6px 0; font-size:13px; text-align:right; font-weight:700;">₹${i.lineTotal}</td></tr>`
    )
    .join('');

  const html = wrapEmail(
    `Order Confirmed · ${order.orderNumber}`,
    `<p style="font-size:14px; color:#6E6257;">Thanks for ordering from D'VERA CAFE! Your <strong>${order.fulfillmentType}</strong> order is now <strong>${order.status}</strong>.</p>
     <table style="width:100%; border-collapse:collapse; margin:16px 0; border-top:1px solid #EAE0D2; border-bottom:1px solid #EAE0D2;">
       ${rows}
     </table>
     <p style="font-size:15px; font-weight:800; color:#DC4D24; text-align:right;">Total: ₹${order.pricing.grandTotal}</p>`
  );
  return sendMail({
    to,
    subject: `Order Confirmed: ${order.orderNumber} — D'VERA CAFE`,
    html,
  });
}

export async function sendReservationConfirmationEmail(to, reservation) {
  if (!to) return;
  const html = wrapEmail(
    `Table Reserved · ${reservation.bookingNumber}`,
    `<p style="font-size:14px; color:#6E6257; line-height:1.6;">
       Your table at D'VERA CAFE is <strong>${reservation.status}</strong>!
     </p>
     <div style="background:#FAF6EF; border:1px solid #EAE0D2; border-radius:12px; padding:14px; font-size:13px; line-height:1.8;">
       <div><strong>Date:</strong> ${reservation.date} (${reservation.session})</div>
       <div><strong>Slot:</strong> ${reservation.slotStart} – ${reservation.slotEnd}</div>
       <div><strong>Table:</strong> ${reservation.table?.tableNumber || ''} (${reservation.table?.zone || ''})</div>
       <div><strong>Guests:</strong> ${reservation.guests}</div>
     </div>`
  );
  return sendMail({
    to,
    subject: `Table Reservation ${reservation.status}: ${reservation.bookingNumber}`,
    html,
  });
}
