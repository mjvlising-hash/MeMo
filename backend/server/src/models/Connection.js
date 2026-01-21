const mongoose = require("mongoose")

const ConnectionSchema = new mongoose.Schema(
  {
    userAId: { type: String, required: true, index: true },
    userBId: { type: String, required: true, index: true },

    scanAAt: { type: Date, default: null },
    scanBAt: { type: Date, default: null },

    status: { type: String, enum: ["pending", "connected"], default: "pending", index: true },

    chatId: { type: String, default: null }
  },
  { timestamps: true }
)

ConnectionSchema.index({ userAId: 1, userBId: 1 }, { unique: true })

module.exports = mongoose.model("Connection", ConnectionSchema)
