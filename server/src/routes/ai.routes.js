const express = require("express");
const router = express.Router();

const {
  getSynergyBullets,
  sendSynergyBulletsToChat,
} = require("../controllers/ai.controller");

// Get bullets (cached if valid)
router.get("/chats/:chatId/synergy", getSynergyBullets);

// Generate bullets then insert as a message into chat
router.post("/chats/:chatId/synergy/send", sendSynergyBulletsToChat);

module.exports = router;
