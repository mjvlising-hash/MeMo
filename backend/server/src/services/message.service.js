const Chat = require("../models/Chat")
const Message = require("../models/Message")

function toCursor(date, id) {
  return Buffer.from(`${date.toISOString()}|${id}`).toString("base64")
}

function fromCursor(cursor) {
  const raw = Buffer.from(String(cursor), "base64").toString("utf8")
  const parts = raw.split("|")
  if (parts.length !== 2) return null
  const dt = new Date(parts[0])
  const id = parts[1]
  if (!dt || Number.isNaN(dt.getTime()) || !id) return null
  return { createdAt: dt, id }
}

async function createMessage({ chatId, senderId, type, body, clientMessageId }) {
  const chat = await Chat.findById(chatId)
  if (!chat) {
    const err = new Error("Chat not found")
    err.statusCode = 404
    throw err
  }

  if (!chat.memberIds.includes(senderId)) {
    const err = new Error("Not a chat member")
    err.statusCode = 403
    throw err
  }

  const doc = {
    chatId: String(chatId),
    senderId: String(senderId),
    type,
    body
  }

  if (clientMessageId) {
    doc.clientMessageId = String(clientMessageId)
  }

  let msg
  try {
    msg = await Message.create(doc)
  } catch (err) {
    if (err && err.code === 11000 && clientMessageId) {
      msg = await Message.findOne({
        chatId: String(chatId),
        senderId: String(senderId),
        clientMessageId: String(clientMessageId)
      })
    } else {
      throw err
    }
  }

  await Chat.updateOne(
    { _id: chatId },
    { $set: { lastMessageAt: msg.createdAt } }
  )

  return msg
}

async function listMessages({ chatId, limit = 30, cursor }) {
  const chat = await Chat.findById(chatId)
  if (!chat) {
    const err = new Error("Chat not found")
    err.statusCode = 404
    throw err
  }

  const q = { chatId: String(chatId) }

  const parsed = cursor ? fromCursor(cursor) : null
  if (parsed) {
    q.$or = [
      { createdAt: { $lt: parsed.createdAt } },
      { createdAt: parsed.createdAt, _id: { $lt: parsed.id } }
    ]
  }

  const safeLimit = Math.max(1, Math.min(Number(limit) || 30, 100))

  const docs = await Message.find(q)
    .sort({ createdAt: -1, _id: -1 })
    .limit(safeLimit + 1)

  const hasMore = docs.length > safeLimit
  const slice = hasMore ? docs.slice(0, safeLimit) : docs

  const nextCursor = hasMore
    ? toCursor(slice[slice.length - 1].createdAt, slice[slice.length - 1]._id)
    : null

  return {
    items: slice,
    nextCursor
  }
}

module.exports = { createMessage, listMessages }
