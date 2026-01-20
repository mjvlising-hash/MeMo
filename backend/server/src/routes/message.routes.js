const express = require("express")
const { postMessage, getMessages } = require("../controllers/message.controller")

const router = express.Router()

router.get("/chats/:id/messages", getMessages)
router.post("/chats/:id/messages", postMessage)

module.exports = router
