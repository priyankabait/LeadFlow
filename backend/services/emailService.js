
'use strict';

const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM_EMAIL = 'LeadFlow <onboarding@resend.dev>';

// Escape user-provided text before inserting it into HTML.
const escapeHtml = (value = '') =>
  String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);

// Password reset email
async function sendPasswordResetEmail(email, resetLink) {
  const { data, error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: [email],
    subject: 'Reset your LeadFlow password',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px;">
        <h2 style="color:#032D60;">LeadFlow Password Reset</h2>
        <p>We received a request to reset your LeadFlow password.</p>
        <p>Click below to create a new password:</p>
        <a href="${resetLink}"
          style="display:inline-block;background:#0176D3;color:white;padding:12px 22px;text-decoration:none;border-radius:8px;">
          Reset Password
        </a>
        <p>This link expires in 15 minutes and can only be used once.</p>
        <p>If you did not request this, you can safely ignore this email.</p>
        <p>Regards,<br/>LeadFlow Security Team</p>
      </div>
    `
  });

  if (error) {
    console.error('Resend password reset email error:', error);
    throw new Error('Unable to send password reset email.');
  }

  return data;
}

// Successful login notification email
async function sendLoginNotificationEmail(email, name) {
  const loginDate = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'long'
  }).format(new Date());

  const loginTime = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  }).format(new Date());

  const safeName = escapeHtml(name || 'User');
  const safeEmail = escapeHtml(email);

  const { data, error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: [email],
    subject: 'New Login to Your LeadFlow Account',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px;color:#334155;">
        <div style="border-bottom:1px solid #e5e7eb;padding-bottom:16px;">
          <h2 style="color:#032D60;margin:0;">LeadFlow Security Alert</h2>
        </div>

        <h3 style="color:#15803d;margin-top:24px;">
          Successful Login
        </h3>

        <p>Hello ${safeName},</p>

        <p>Your LeadFlow account was successfully accessed.</p>

        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:16px;margin:20px 0;">
          <p><strong>Account:</strong> ${safeEmail}</p>
          <p><strong>Date:</strong> ${loginDate}</p>
          <p><strong>Time:</strong> ${loginTime} IST</p>
          <p><strong>Status:</strong> Successful</p>
        </div>

        <p>
          If you recognize this activity, no further action is needed.
        </p>

        <p>
          If you did not log in, please reset your password immediately
          and secure your account.
        </p>

        <p style="margin-top:28px;">
          Regards,<br/>
          <strong>LeadFlow Security Team</strong>
        </p>
      </div>
    `
  });

  if (error) {
    console.error('Resend login notification error:', error);
    throw new Error('Unable to send login notification email.');
  }

  return data;
}

module.exports = {
  sendPasswordResetEmail,
  sendLoginNotificationEmail
};
