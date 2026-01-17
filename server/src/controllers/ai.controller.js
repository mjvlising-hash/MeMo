// src/controllers/ai.controller.js
const { getSynergyForChat, sendSynergyToChat } = require("../services/ai.service");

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
    const status = err.statusCode || 500;

    return res.status(status).json({
      message: "Failed to generate synergy bullets",
      error: process.env.NODE_ENV !== "production" ? err.message : undefined,
    });
  }
}

async function sendSynergyBulletsToChat(req, res) {
  try {
    const { chatId } = req.params;
    const force = String(req.body?.force || "false") === "true";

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
    const status = err.statusCode || 500;

    return res.status(status).json({
      message: "Failed to send synergy bullets to chat",
      error: process.env.NODE_ENV !== "production" ? err.message : undefined,
    });
  }
}

module.exports = { getSynergyBullets, sendSynergyBulletsToChat };
