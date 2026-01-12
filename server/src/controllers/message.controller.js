const { createMessage, listMessages } = require("../services/message.service")

async function postMessage(req, res) {
  try {
    console.log("debug content-type", req.headers["content-type"])
console.log("debug body", req.body)

    const senderId = String(req.header("x-user-id") || "").trim()
    if (!senderId) {
      return res.status(401).json({ error: "Missing x-user-id header for dev auth" })
    }

    const chatId = req.params.id
    const { type, body, clientMessageId } = req.body || {}

    if (!type || !body) {
      return res.status(400).json({ error: "Missing type or body" })
    }

    if (type !== "text") {
      return res.status(400).json({ error: "Phase 2 only supports type text" })
    }

    const msg = await createMessage({ chatId, senderId, type, body, clientMessageId })
    return res.json({ message: msg })
  } catch (err) {
    const status = err.statusCode || 500
    return res.status(status).json({ error: err.message || "Failed to send message" })
  }
}

async function getMessages(req, res) {
  try {
    const senderId = String(req.header("x-user-id") || "").trim()
    if (!senderId) {
      return res.status(401).json({ error: "Missing x-user-id header for dev auth" })
    }

    const chatId = req.params.id
    const limit = req.query.limit
    const cursor = req.query.cursor

    const out = await listMessages({ chatId, limit, cursor })

    return res.json({
      items: out.items,
      nextCursor: out.nextCursor
    })
  } catch (err) {
    const status = err.statusCode || 500
    return res.status(status).json({ error: err.message || "Failed to load messages" })
  }
}

module.exports = { postMessage, getMessages }
