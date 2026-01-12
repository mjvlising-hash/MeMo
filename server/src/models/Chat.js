const mongoose = require("mongoose")

const ChatSchema = new mongoose.Schema(
  {
    memberIds: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length === 2,
        message: "memberIds must be length 2"
      },
      index: true
    },
    connectionId: { type: String, required: true, unique: true, index: true },

    lastMessageAt: { type: Date, default: null }
  },
  { timestamps: true }
)

module.exports = mongoose.model("Chat", ChatSchema)
