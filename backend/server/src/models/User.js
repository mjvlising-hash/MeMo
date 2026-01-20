// src/models/User.js
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: { type: String, default: "" },
    role: {
      type: String,
      enum: ["attendee", "organizer", "recruiter", "speaker"],
      default: "attendee",
    },

    // ✅ QR payload code (used for scanning)
    qrCode: {
      type: String,
      unique: true,
      sparse: true, // ✅ allows many users with qrCode missing/undefined
      default: undefined,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
