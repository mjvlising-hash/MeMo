// src/routes/dev.routes.js
const express = require("express");
const router = express.Router();

const Chat = require("../models/Chat");
const User = require("../models/User");
const Message = require("../models/Message");

/**
 * DEV ONLY ROUTES
 * Mounted only when NODE_ENV !== "production"
 *
 * Endpoints:
 *  - GET  /dev                              Simple ping
 *
 *  - GET  /dev/users?q=...                  List users (optionally filter by email)
 *  - GET  /dev/users/:id                    Get one user by id
 *
 *  - POST /dev/create-chat                  Create or fetch a 2-person chat (by email or userId)
 *
 *  - GET  /dev/chats?userId=...             List chats (optionally filter by member)
 *  - GET  /dev/chats/:id                    Get one chat (with recent messages)
 *
 *  - POST /dev/reset                        Danger: wipes Chats + Messages (keeps Users)
 */

/** Health-ish ping for dev routes */
router.get("/dev", (req, res) => {
  res.json({ ok: true, dev: true });
});

/** List users (safe fields only). Optional: ?q=email-substring */
router.get("/dev/users", async (req, res) => {
  try {
    const q = String(req.query.q || "").toLowerCase().trim();
    const filter = q ? { email: { $regex: q, $options: "i" } } : {};

    const users = await User.find(filter, {
      email: 1,
      createdAt: 1,
      updatedAt: 1,
    }).sort({ createdAt: -1 });

    return res.json({ count: users.length, users });
  } catch (err) {
    console.error("dev/users error:", err);
    return res.status(500).json({ message: "Failed to fetch users", error: err.message });
  }
});

/** Get one user by id (safe fields only) */
router.get("/dev/users/:id", async (req, res) => {
  try {
    const userId = String(req.params.id || "").trim();

    const user = await User.findById(userId, {
      email: 1,
      createdAt: 1,
      updatedAt: 1,
    });

    if (!user) return res.status(404).json({ message: "User not found" });

    return res.json({ user });
  } catch (err) {
    console.error("dev/users/:id error:", err);
    return res.status(400).json({ message: "Invalid user id", error: err.message });
  }
});

/**
 * DEV ONLY: create a valid chat between 2 users (by email or userId)
 * Body:
 *  {
 *    "userAEmail": "a@x.com", "userBEmail": "b@x.com"
 *    OR
 *    "userAId": "...", "userBId": "..."
 *  }
 *
 * Returns: chat + seededMessageId
 */
router.post("/dev/create-chat", async (req, res) => {
  try {
    const { userAEmail, userBEmail, userAId, userBId } = req.body || {};

    const normalizeEmail = (e) => String(e || "").toLowerCase().trim();

    // Resolve users either by email or by id
    const userA = userAId ? await User.findById(userAId) : await User.findOne({ email: normalizeEmail(userAEmail) });
    const userB = userBId ? await User.findById(userBId) : await User.findOne({ email: normalizeEmail(userBEmail) });

    if (!userA || !userB) {
      return res.status(400).json({
        message: "Both users must exist. Provide userAEmail/userBEmail or userAId/userBId.",
      });
    }

    if (String(userA._id) === String(userB._id)) {
      return res.status(400).json({ message: "userA and userB must be different users" });
    }

    const memberIds = [String(userA._id), String(userB._id)].sort();

    // Deterministic connectionId so duplicates don't spam
    const connectionId = `dev_${memberIds[0]}_${memberIds[1]}`;

    // If chat already exists for this connectionId, return it
    let chat = await Chat.findOne({ connectionId });
    if (!chat) {
      chat = await Chat.create({
        memberIds,
        connectionId,
        lastMessageAt: null,
      });
    }

    // Optional: seed one starter message so AI has context (only if chat is empty)
    const existingMsg = await Message.findOne({ chatId: String(chat._id) }).select("_id");
    let seededMessageId = null;

    if (!existingMsg) {
      const seed = await Message.create({
        chatId: String(chat._id),
        senderId: String(userA._id),
        type: "text",
        body: {
          text: `Hi! I'm ${userA.email}. Nice meeting you — what are you working on?`,
        },
      });
      seededMessageId = seed._id;
    }

    return res.json({
      message: "Dev chat ready",
      chat: {
        _id: chat._id,
        connectionId: chat.connectionId,
        memberIds: chat.memberIds,
        lastMessageAt: chat.lastMessageAt,
      },
      seededMessageId,
    });
  } catch (err) {
    console.error("dev/create-chat error:", err);
    return res.status(500).json({ message: "Failed to create dev chat", error: err.message });
  }
});

/** List chats (optionally filter by member userId) */
router.get("/dev/chats", async (req, res) => {
  try {
    const userId = String(req.query.userId || "").trim();
    const filter = userId ? { memberIds: userId } : {};

    const chats = await Chat.find(filter, {
      memberIds: 1,
      connectionId: 1,
      lastMessageAt: 1,
      createdAt: 1,
      updatedAt: 1,
    }).sort({ updatedAt: -1 });

    return res.json({ count: chats.length, chats });
  } catch (err) {
    console.error("dev/chats error:", err);
    return res.status(500).json({ message: "Failed to fetch chats", error: err.message });
  }
});

/** Get one chat + recent messages (useful for debugging) */
router.get("/dev/chats/:id", async (req, res) => {
  try {
    const chatId = String(req.params.id || "").trim();
    const chat = await Chat.findById(chatId);

    if (!chat) return res.status(404).json({ message: "Chat not found" });

    const messages = await Message.find({ chatId: String(chat._id) })
      .sort({ createdAt: -1 })
      .limit(20);

    return res.json({ chat, messages });
  } catch (err) {
    console.error("dev/chats/:id error:", err);
    return res.status(500).json({ message: "Failed to fetch chat", error: err.message });
  }
});

/**
 * DANGER: wipe dev chat data (keeps users)
 * Useful when resetting local testing quickly.
 */
router.post("/dev/reset", async (req, res) => {
  try {
    const chatDel = await Chat.deleteMany({});
    const msgDel = await Message.deleteMany({});

    return res.json({
      message: "Dev reset complete",
      deleted: {
        chats: chatDel.deletedCount,
        messages: msgDel.deletedCount,
      },
    });
  } catch (err) {
    console.error("dev/reset error:", err);
    return res.status(500).json({ message: "Failed to reset dev data", error: err.message });
  }
});

module.exports = router;
