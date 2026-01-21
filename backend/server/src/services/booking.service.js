const Chat = require("../models/Chat")
const Booking = require("../models/Booking")
const Message = require("../models/Message")

async function createBooking({ chatId, userId, payload }) {
  const chat = await Chat.findById(chatId)
  if (!chat) {
    const err = new Error("Chat not found")
    err.statusCode = 404
    throw err
  }

  if (!chat.memberIds.includes(userId)) {
    const err = new Error("Not a chat member")
    err.statusCode = 403
    throw err
  }

  const {
    title,
    description,
    startAt,
    endAt,
    timezone,
    locationType,
    locationDetails,
    reminderPolicy
  } = payload || {}

  if (!title || !startAt || !endAt || !timezone || !locationType) {
    const err = new Error("Missing required booking fields")
    err.statusCode = 400
    throw err
  }

  const booking = await Booking.create({
    chatId: String(chatId),
    createdByUserId: String(userId),
    title: String(title),
    description: description ? String(description) : null,
    startAt: new Date(startAt),
    endAt: new Date(endAt),
    timezone: String(timezone),
    locationType: String(locationType),
    locationDetails: locationDetails ? String(locationDetails) : null,
    reminderPolicy: reminderPolicy ? String(reminderPolicy) : "24h,1h",
    status: "proposed"
  })

  const bookingMessage = await Message.create({
    chatId: String(chatId),
    senderId: null,
    type: "booking",
    body: {
      bookingId: String(booking._id),
      status: booking.status,
      title: booking.title,
      startAt: booking.startAt,
      endAt: booking.endAt,
      timezone: booking.timezone,
      locationType: booking.locationType,
      locationDetails: booking.locationDetails
    }
  })

  await Chat.updateOne(
    { _id: chatId },
    { $set: { lastMessageAt: bookingMessage.createdAt } }
  )

  return { booking, bookingMessage }
}

async function updateBooking({ bookingId, userId, action, patch }) {
  const booking = await Booking.findById(bookingId)
  if (!booking) {
    const err = new Error("Booking not found")
    err.statusCode = 404
    throw err
  }

  const chat = await Chat.findById(booking.chatId)
  if (!chat) {
    const err = new Error("Chat not found")
    err.statusCode = 404
    throw err
  }

  if (!chat.memberIds.includes(userId)) {
    const err = new Error("Not a chat member")
    err.statusCode = 403
    throw err
  }

  if (booking.status === "cancelled") {
    const err = new Error("Booking already cancelled")
    err.statusCode = 400
    throw err
  }

  const update = {}

  if (action === "confirm") {
    update.status = "confirmed"
  } else if (action === "cancel") {
    update.status = "cancelled"
  } else if (action === "proposeNew") {
    const { startAt, endAt, timezone, locationType, locationDetails, title } = patch || {}
    if (!startAt || !endAt || !timezone || !locationType) {
      const err = new Error("Missing fields for proposeNew")
      err.statusCode = 400
      throw err
    }
    update.status = "proposed"
    update.startAt = new Date(startAt)
    update.endAt = new Date(endAt)
    update.timezone = String(timezone)
    update.locationType = String(locationType)
    update.locationDetails = locationDetails ? String(locationDetails) : null
    if (title) update.title = String(title)
  } else {
    const err = new Error("Invalid action")
    err.statusCode = 400
    throw err
  }

  const updated = await Booking.findOneAndUpdate(
    { _id: bookingId },
    { $set: update },
    { new: true }
  )

  const systemMsg = await Message.create({
    chatId: String(updated.chatId),
    senderId: null,
    type: "booking",
    body: {
      bookingId: String(updated._id),
      status: updated.status,
      title: updated.title,
      startAt: updated.startAt,
      endAt: updated.endAt,
      timezone: updated.timezone,
      locationType: updated.locationType,
      locationDetails: updated.locationDetails,
      action,
      actedBy: userId
    }
  })

  await Chat.updateOne(
    { _id: updated.chatId },
    { $set: { lastMessageAt: systemMsg.createdAt } }
  )

  return { booking: updated, bookingMessage: systemMsg }
}

module.exports = { createBooking, updateBooking }
