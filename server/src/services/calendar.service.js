const Chat = require("../models/Chat")
const Booking = require("../models/Booking")

function parseIsoOrNull(v) {
  if (!v) return null
  const d = new Date(String(v))
  if (Number.isNaN(d.getTime())) return null
  return d
}

async function listCalendar({ userId, from, to }) {
  const fromDt = parseIsoOrNull(from)
  const toDt = parseIsoOrNull(to)

  if (!fromDt || !toDt) {
    const err = new Error("Missing or invalid from or to, must be ISO dates")
    err.statusCode = 400
    throw err
  }

  if (toDt <= fromDt) {
    const err = new Error("to must be after from")
    err.statusCode = 400
    throw err
  }

  const chats = await Chat.find({ memberIds: userId }).select("_id")
  const chatIds = chats.map((c) => String(c._id))

  if (chatIds.length === 0) {
    return { items: [] }
  }

  const items = await Booking.find({
    chatId: { $in: chatIds },
    status: "confirmed",
    startAt: { $gte: fromDt, $lt: toDt }
  })
    .sort({ startAt: 1 })
    .limit(500)

  return { items }
}

module.exports = { listCalendar }
