const nodemailer = require("nodemailer");

const {
  EMAIL_HOST,
  EMAIL_PORT,
  EMAIL_SECURE,
  EMAIL_USER,
  EMAIL_PASS,
  EMAIL_FROM,
} = process.env;

const transporter = nodemailer.createTransport({
  host: EMAIL_HOST,
  port: Number(EMAIL_PORT),
  secure: String(EMAIL_SECURE) === "true",
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASS,
  },
});

async function sendEmail({ to, subject, text, html }) {
  if (!to) throw new Error("sendEmail: missing 'to'");

  const from = EMAIL_FROM || EMAIL_USER;

  return transporter.sendMail({
    from,
    to,
    subject,
    text,
    html,
  });
}

async function sendLoginCodeEmail({ to, code }) {
  const subject = "Your MeMo login code";
  const text = `Your MeMo login code is: ${code}\nThis code expires in 10 minutes.`;

  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.5;">
      <h2>MeMo Login</h2>
      <p>Your login code is:</p>
      <div style="font-size: 28px; font-weight: bold; letter-spacing: 4px; margin: 16px 0;">
        ${code}
      </div>
      <p>This code expires in <b>10 minutes</b>.</p>
    </div>
  `;

  return sendEmail({ to, subject, text, html });
}

module.exports = { sendEmail, sendLoginCodeEmail };
