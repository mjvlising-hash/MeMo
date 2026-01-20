const mongoose = require("mongoose")

const BookingSchema = new mongoose.Schema(
  {
    chatId: { type: String, required: true, index: true },
    createdByUserId: { type: String, required: true, index: true },

    title: { type: String, required: true },
    description: { type: String, default: null },

    startAt: { type: Date, required: true, index: true },
    endAt: { type: Date, required: true },

    timezone: { type: String, required: true },

    locationType: { type: String, enum: ["inPerson", "videoCall"], required: true },
    locationDetails: { type: String, default: null },

    reminderPolicy: { type: String, default: "24h,1h" },

    status: { type: String, enum: ["proposed", "confirmed", "cancelled"], default: "proposed", index: true }
  },
  { timestamps: true }
)

module.exports = mongoose.model("Booking", BookingSchema)
