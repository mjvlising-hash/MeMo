const Connection = require("../models/Connection")
const Chat = require("../models/Chat")
const Message = require("../models/Message")

function canonicalPair(id1, id2) {
  return id1 < id2 ? [id1, id2] : [id2, id1]
}

async function upsertScan(connectionUserAId, connectionUserBId, scannerId) {
  const scannerIsA = scannerId === connectionUserAId
  const now = new Date()

  const baseUpdate = {
    $setOnInsert: {
      userAId: connectionUserAId,
      userBId: connectionUserBId,
      status: "pending",
      chatId: null,
      scanAAt: null,
      scanBAt: null
    },
    $set: {
      updatedAt: now
    }
  }

  let conn = await Connection.findOneAndUpdate(
    { userAId: connectionUserAId, userBId: connectionUserBId },
    baseUpdate,
    { upsert: true, new: true }
  )

  const patch = {}
  if (scannerIsA && !conn.scanAAt) patch.scanAAt = now
  if (!scannerIsA && !conn.scanBAt) patch.scanBAt = now

  if (Object.keys(patch).length > 0) {
    conn = await Connection.findOneAndUpdate(
      { _id: conn._id },
      { $set: patch },
      { new: true }
    )
  }

  const hasBoth = Boolean(conn.scanAAt) && Boolean(conn.scanBAt)
  if (hasBoth && conn.status !== "connected") {
    conn = await Connection.findOneAndUpdate(
      { _id: conn._id },
      { $set: { status: "connected" } },
      { new: true }
    )
  }

  return conn
}

async function ensureChatAndSeed({ connection, userAId, userBId }) {
  if (connection.status !== "connected") {
    return { chatId: null, seeded: false }
  }

  if (connection.chatId) {
    return { chatId: connection.chatId, seeded: false }
  }

  const connectionId = String(connection._id)

  let chatDoc = null
  let createdNewChat = false

  try {
    chatDoc = await Chat.create({
      memberIds: [userAId, userBId],
      connectionId
    })
    createdNewChat = true
  } catch (err) {
    if (err && err.code === 11000) {
      chatDoc = await Chat.findOne({ connectionId })
      createdNewChat = false
    } else {
      throw err
    }
  }

  if (!chatDoc) {
    throw new Error("Failed to create or load chat")
  }

  const chatId = String(chatDoc._id)

  const updated = await Connection.findOneAndUpdate(
    { _id: connection._id, chatId: null },
    { $set: { chatId } },
    { new: true }
  )

  const finalChatId = updated && updated.chatId ? updated.chatId : chatId

  if (createdNewChat) {
    const seedMessages = [
      {
        chatId: finalChatId,
        senderId: null,
        type: "system",
        body: {
          kind: "profileCard",
          user: {
            id: userAId,
            fullName: "TBD",
            avatarUrl: null,
            roleTitle: null,
            seniorityLevel: null,
            currentFocus: null,
            lookingFor: [],
            offering: [],
            interests: []
          }
        }
      },
      {
        chatId: finalChatId,
        senderId: null,
        type: "system",
        body: {
          kind: "profileCard",
          user: {
            id: userBId,
            fullName: "TBD",
            avatarUrl: null,
            roleTitle: null,
            seniorityLevel: null,
            currentFocus: null,
            lookingFor: [],
            offering: [],
            interests: []
          }
        }
      },
      {
        chatId: finalChatId,
        senderId: null,
        type: "system",
        body: {
          kind: "orgCard",
          org: {
            id: "org_tbd_" + userAId,
            companyName: "TBD",
            industryTags: [],
            currentlyBuilding: null,
            fundingStatus: null,
            hiringStatus: false,
            hiringRoles: null,
            websiteUrl: null
          }
        }
      },
      {
        chatId: finalChatId,
        senderId: null,
        type: "system",
        body: {
          kind: "orgCard",
          org: {
            id: "org_tbd_" + userBId,
            companyName: "TBD",
            industryTags: [],
            currentlyBuilding: null,
            fundingStatus: null,
            hiringStatus: false,
            hiringRoles: null,
            websiteUrl: null
          }
        }
      }
    ]

    await Message.insertMany(seedMessages)
  }

  return { chatId: finalChatId, seeded: createdNewChat }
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

  const connection = await upsertScan(userAId, userBId, scannerUserId)

  const ensured = await ensureChatAndSeed({ connection, userAId, userBId })

  return {
    status: connection.status,
    connectionId: String(connection._id),
    chatId: ensured.chatId || null
  }
}

module.exports = { handleScan }
