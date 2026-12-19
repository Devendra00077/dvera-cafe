import nodemailer from 'nodemailer';

let transporter = null;

export function getTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    return null;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT) || 587,
      secure: Number(SMTP_PORT) === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
  }
  return transporter;
}

export async function sendMail({ to, subject, html, text }) {
  const client = getTransporter();
  if (!client) {
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[MAILER DEV] To: ${to} | Subject: ${subject}`);
    }
    return { skipped: true };
  }
  const from = process.env.EMAIL_FROM || "D'VERA CAFE <noreply@dveracafe.in>";
  return client.sendMail({ from, to, subject, html, text });
}
