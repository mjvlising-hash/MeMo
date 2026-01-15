// src/controllers/ai.controller.js
const {
  getSynergyForChat,
  sendSynergyToChat,
} = require("../services/ai.service");

async function getSynergyBullets(req, res) {
  try {
    const { chatId } = req.params;
    const force = String(req.query.force || "false") === "true";

    const result = await getSynergyForChat({ chatId, force });

    return res.json({
      chatId,
      cached: result.cached,
      bullets: result.bullets,
      meta: result.meta,
    });
  } catch (err) {
    console.error("getSynergyBullets error:", err);
    return res.status(500).json({ message: "Failed to generate synergy bullets" });
  }
}

async function sendSynergyBulletsToChat(req, res) {
  try {
    const { chatId } = req.params;
    const force = Boolean(req.body?.force);

    const result = await sendSynergyToChat({ chatId, force });

    return res.json({
      chatId,
      cached: result.cached,
      bullets: result.bullets,
      messageId: result.messageId,
      meta: result.meta,
    });
  } catch (err) {
    console.error("sendSynergyBulletsToChat error:", err);
    return res.status(500).json({ message: "Failed to send synergy bullets to chat" });
  }
}

module.exports = { getSynergyBullets, sendSynergyBulletsToChat };
