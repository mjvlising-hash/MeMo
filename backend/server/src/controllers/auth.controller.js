// src/controllers/auth.controller.js
const bcrypt = require("bcryptjs");

const User = require("../models/User");
const LoginCode = require("../models/LoginCode");
const { sendLoginCodeEmail } = require("../services/email.service");

function generate6DigitCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function generateQrCodeValue() {
  // Simple unique-ish code for demo; good enough for now.
  // Later you can make this more structured (e.g., include userId).
  return (
    "memo_" +
    Date.now().toString(36) +
    "_" +
    Math.random().toString(36).slice(2, 10)
  );
}

async function ensureUserHasQrCode(user) {
  if (!user.qrCode) {
    user.qrCode = generateQrCodeValue();
    await user.save();
  }
  return user;
}

async function requestLoginCode(req, res) {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    const normalized = String(email).toLowerCase().trim();

    // Find or create user
    let user = await User.findOne({ email: normalized });

    if (!user) {
      user = await User.create({
        email: normalized,
        qrCode: generateQrCodeValue(),
      });
    } else {
      user = await ensureUserHasQrCode(user);
    }

    // OPTIONAL cleanup: remove older unused codes for this email
    await LoginCode.deleteMany({
      email: normalized,
      usedAt: null,
    });

    const code = generate6DigitCode();
    const codeHash = await bcrypt.hash(code, 10);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    await LoginCode.create({ email: normalized, codeHash, expiresAt });

    await sendLoginCodeEmail({ to: normalized, code });

    return res.json({
      message: "Login code sent",
      email: normalized,
    });
  } catch (err) {
    console.error("requestLoginCode error:", err);
    return res.status(500).json({ message: "Failed to send login code" });
  }
}

async function verifyLoginCode(req, res) {
  try {
    const { email, code } = req.body;
    if (!email || !code) {
      return res.status(400).json({ message: "Email and code are required" });
    }

    const normalized = String(email).toLowerCase().trim();
    const inputCode = String(code).trim();

    // Latest valid unused login code
    const record = await LoginCode.findOne({
      email: normalized,
      usedAt: null,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    if (!record) {
      return res.status(400).json({ message: "Invalid or expired code" });
    }

    const ok = await bcrypt.compare(inputCode, record.codeHash);
    if (!ok) {
      return res.status(400).json({ message: "Invalid or expired code" });
    }

    record.usedAt = new Date();
    await record.save();

    const user = await User.findOne({ email: normalized });
    if (!user) return res.status(404).json({ message: "User not found" });

    // Ensure qrCode exists (in case older users were created without it)
    await ensureUserHasQrCode(user);

    return res.json({
      message: "Login success",
      user: {
        _id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        qrCode: user.qrCode,
      },
    });
  } catch (err) {
    console.error("verifyLoginCode error:", err);
    return res.status(500).json({ message: "Failed to verify login code" });
  }
}

module.exports = { requestLoginCode, verifyLoginCode };
