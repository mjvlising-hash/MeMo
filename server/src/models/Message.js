const mongoose = require("mongoose")

const MessageSchema = new mongoose.Schema(
  {
    chatId: { type: String, required: true, index: true },
    senderId: { type: String, default: null, index: true },

    type: {
      type: String,
      required: true,
      enum: ["text", "system", "booking", "aiSuggestion", "snapshot"]
    },

    body: { type: Object, required: true },

    clientMessageId: { type: String }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
)

MessageSchema.index(
  { chatId: 1, senderId: 1, clientMessageId: 1 },
  {
    unique: true,
    partialFilterExpression: { clientMessageId: { $exists: true, $type: "string" } }
  }
)

module.exports = mongoose.model("Message", MessageSchema)
