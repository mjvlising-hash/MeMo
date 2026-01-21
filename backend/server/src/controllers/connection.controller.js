const Connection = require("../models/Connection");
const User = require("../models/User");
const Chat = require("../models/Chat");

async function getUserConnections(req, res) {
  try {
    const userId = String(req.header("x-user-id") || "").trim();
    if (!userId) {
      return res.status(401).json({ error: "Missing x-user-id header for dev auth" });
    }

    const connections = await Connection.find({
      $or: [{ userAId: userId }, { userBId: userId }],
      status: "connected"
    }).sort({ updatedAt: -1 });

    const connectionsWithDetails = await Promise.all(
      connections.map(async (conn) => {
        const otherUserId = conn.userAId === userId ? conn.userBId : conn.userAId;
        const otherUser = await User.findById(otherUserId);
        
        let chat = null;
        if (conn.chatId) {
          chat = await Chat.findById(conn.chatId);
        }

        return {
          connectionId: conn._id,
          user: {
            _id: otherUser._id,
            name: otherUser.name,
            email: otherUser.email,
            role: otherUser.role,
            qrCode: otherUser.qrCode
          },
          chatId: conn.chatId,
          aiSummary: chat?.aiSynergy?.bullets?.join('\n') || null,
          connectedAt: conn.updatedAt,
          lastMessageAt: chat?.lastMessageAt || null
        };
      })
    );

    return res.json({ connections: connectionsWithDetails });
  } catch (err) {
    console.error("getUserConnections error:", err);
    return res.status(500).json({ error: "Failed to get connections" });
  }
}

module.exports = { getUserConnections };