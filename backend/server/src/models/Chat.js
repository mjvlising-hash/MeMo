// src/models/Chat.js

const mongoose = require("mongoose");

const ChatSchema = new mongoose.Schema(
  {
    // Exactly two users per chat
    memberIds: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length === 2,
        message: "memberIds must be length 2",
      },
      index: true,
    },

    // One chat per connection
    connectionId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    // Used for sorting chats by recency
    lastMessageAt: {
      type: Date,
      default: null,
    },

    /**
     * ===============================
     * AI SYNERGY CACHE
     * ===============================
     * Cached per-chat AI output so we:
     * - avoid repeated Gemini calls
     * - keep bullets stable unless context changes
     * - handle rate limits gracefully (cooldown)
     */
    aiSynergy: {
      bullets: {
        type: [String],
        default: [],
      },

      // Hash of inputs used to generate bullets
      inputsHash: {
        type: String,
        default: "",
      },

      // Which model produced it (e.g. "models/gemini-2.0-flash")
      model: {
        type: String,
        default: "",
      },

      // When AI output was last generated
      updatedAt: {
        type: Date,
        default: null,
      },

      // 🚦 Rate-limit / quota cooldown
      // If set to a future time, backend should skip calling Gemini
      cooldownUntil: {
        type: Date,
        default: null,
      },

      // Diagnostics for debugging + frontend messaging
      lastError: {
        type: String,
        default: "",
      },

      lastErrorAt: {
        type: Date,
        default: null,
      },
    },
  },
  { timestamps: true }
);

// Helpful indexes (optional, but safe)
// memberIds is already indexed by field index: true above
ChatSchema.index({ connectionId: 1 }, { unique: true });

module.exports = mongoose.model("Chat", ChatSchema);
