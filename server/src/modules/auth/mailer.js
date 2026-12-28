import nodemailer from 'nodemailer';
import { env, isMailConfigured } from '../../config/env.js';

// Delivery is selected with MAIL_PROVIDER (smtp | resend | brevo). Switching providers, for example
// from a free host (HTTPS API) to a paid host (SMTP), only needs environment changes, not code changes.

let smtpTransport = null;
let customSender = null;

// Tests and the E2E harness replace delivery with a function receiving `{ to, subject, text, html }`.
export function setMailSender(sender) {
  customSender = sender;
}

function getSmtpTransport() {
  if (!smtpTransport) {
    smtpTransport = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: { user: env.smtp.user, pass: env.smtp.pass },
    });
  }
  return smtpTransport;
}

// Accepts "Name <address@example.com>" or a bare address.
function parseSender(value) {
  const match = /^\s*(?:"?([^"<]*?)"?\s*)?<([^>]+)>\s*$/.exec(value);
  return match ? { name: (match[1] || '').trim(), email: match[2].trim() } : { name: '', email: value.trim() };
}

async function postJson(url, headers, body, providerName) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`${providerName} rejected the email (HTTP ${response.status}): ${detail.slice(0, 200)}`);
  }
}

async function sendViaResend({ to, subject, text, html }) {
  await postJson(
    'https://api.resend.com/emails',
    { Authorization: `Bearer ${env.mail.resendApiKey}` },
    { from: env.mail.from, to: [to], subject, text, html },
    'Resend',
  );
}

async function sendViaBrevo({ to, subject, text, html }) {
  const sender = parseSender(env.mail.from);
  await postJson(
    'https://api.brevo.com/v3/smtp/email',
    { 'api-key': env.mail.brevoApiKey },
    {
      sender: sender.name ? sender : { email: sender.email },
      to: [{ email: to }],
      subject,
      textContent: text,
      htmlContent: html,
    },
    'Brevo',
  );
}

async function deliver(message) {
  if (customSender) return customSender(message);

  if (isMailConfigured()) {
    if (env.mail.provider === 'resend') return sendViaResend(message);
    if (env.mail.provider === 'brevo') return sendViaBrevo(message);
    return getSmtpTransport().sendMail({ from: env.mail.from || env.smtp.user, ...message });
  }

  if (!env.isProd) {
    // Development convenience only: no provider is configured, so show the email on the server console.
    console.warn(`[MAIL] No mail provider configured. Email to ${message.to} not sent. Content:\n${message.text}`);
    return undefined;
  }
  throw new Error(`Mail provider "${env.mail.provider}" is not configured. Check the MAIL_* / SMTP_* / *_API_KEY variables.`);
}

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export async function sendPasswordResetEmail({ to, link, minutes }) {
  const text = [
    'We received a request to reset the password for your FrameCraft Studio admin account.',
    '',
    `Open this link to choose a new password (valid for ${minutes} minutes, usable once):`,
    link,
    '',
    'If you did not request this, you can ignore this email — your password will not change.',
  ].join('\n');

  const html = `
    <p>We received a request to reset the password for your FrameCraft Studio admin account.</p>
    <p><a href="${escapeHtml(link)}">Choose a new password</a></p>
    <p>This link is valid for ${minutes} minutes and can be used once.</p>
    <p>If you did not request this, you can ignore this email — your password will not change.</p>`;

  await deliver({ to, subject: 'Reset your FrameCraft Studio admin password', text, html });
}
