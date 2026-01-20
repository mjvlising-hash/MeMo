const Connection = require("../models/Connection")
const Chat = require("../models/Chat")
const User = require("../models/User")

function canonicalPair(id1, id2) {
  return id1 < id2 ? [id1, id2] : [id2, id1]
}

async function handleScan({ scannerUserId, scannedUserToken }) {
  const scannedUserId = String(scannedUserToken || "").trim()
  
  if (!scannedUserId) {
    const err = new Error("Missing scannedUserToken")
    err.statusCode = 400
    throw err
  }
  
  if (scannedUserId === scannerUserId) {
    const err = new Error("Cannot scan yourself")
    err.statusCode = 400
    throw err
  }

  const pair = canonicalPair(scannerUserId, scannedUserId)
  const userAId = pair[0]
  const userBId = pair[1]

  // Find or create connection
  let connection = await Connection.findOne({ userAId, userBId })

  if (!connection) {
    connection = await Connection.create({
      userAId,
      userBId,
      status: "connected",
      scanAAt: new Date(),
      scanBAt: new Date()
    })
  }

  // Find or create chat
  let chat = null
  if (connection.chatId) {
    chat = await Chat.findById(connection.chatId)
  }

  if (!chat) {
    const connectionId = String(connection._id)
    
    try {
      chat = await Chat.create({
        memberIds: [userAId, userBId],
        connectionId
      })
    } catch (err) {
      if (err.code === 11000) {
        chat = await Chat.findOne({ connectionId })
      } else {
        throw err
      }
    }

    if (chat) {
      await Connection.findByIdAndUpdate(connection._id, { chatId: String(chat._id) })
    }
  }

  // Load users for response
  const user1 = await User.findById(userAId)
  const user2 = await User.findById(userBId)

  return {
    status: "connected",
    connectionId: String(connection._id),
    chatId: chat ? String(chat._id) : null,
    connection: {
      _id: connection._id,
      status: "connected",
      user1: { _id: user1._id, name: user1.name, email: user1.email, role: user1.role },
      user2: { _id: user2._id, name: user2.name, email: user2.email, role: user2.role },
      createdAt: connection.createdAt
    },
    chat: chat ? {
      _id: chat._id,
      memberIds: chat.memberIds,
      connectionId: chat.connectionId
    } : null
  }
}

module.exports = { handleScan }