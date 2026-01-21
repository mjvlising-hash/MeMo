const { createBooking, updateBooking } = require("../services/booking.service")
const Booking = require("../models/Booking")

function icsEscape(s) {
  return String(s || "")
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;")
}

function toIcsUtc(dt) {
  const d = new Date(dt)
  const pad = (n) => String(n).padStart(2, "0")
  return (
    d.getUTCFullYear() +
    pad(d.getUTCMonth() + 1) +
    pad(d.getUTCDate()) +
    "T" +
    pad(d.getUTCHours()) +
    pad(d.getUTCMinutes()) +
    pad(d.getUTCSeconds()) +
    "Z"
  )
}

async function getBookingIcs(req, res) {
  try {
    const userId = String(req.header("x-user-id") || "").trim()
    if (!userId) return res.status(401).json({ error: "Missing x-user-id header for dev auth" })

    const bookingId = req.params.id
    const booking = await Booking.findById(bookingId)

    if (!booking) return res.status(404).json({ error: "Booking not found" })

    const title = booking.title || "Follow up"
    const desc = booking.description || ""
    const loc = booking.locationDetails || ""

    const uid = `${String(booking._id)}@memo`
    const dtstamp = toIcsUtc(new Date())
    const dtstart = toIcsUtc(booking.startAt)
    const dtend = toIcsUtc(booking.endAt)

    const ics =
      "BEGIN:VCALENDAR\n" +
      "VERSION:2.0\n" +
      "PRODID:MeMo\n" +
      "CALSCALE:GREGORIAN\n" +
      "METHOD:PUBLISH\n" +
      "BEGIN:VEVENT\n" +
      `UID:${uid}\n` +
      `DTSTAMP:${dtstamp}\n` +
      `DTSTART:${dtstart}\n` +
      `DTEND:${dtend}\n` +
      `SUMMARY:${icsEscape(title)}\n` +
      `DESCRIPTION:${icsEscape(desc)}\n` +
      `LOCATION:${icsEscape(loc)}\n` +
      "END:VEVENT\n" +
      "END:VCALENDAR\n"

    res.setHeader("Content-Type", "text/calendar; charset=utf-8")
    res.setHeader("Content-Disposition", `attachment; filename="memo-booking-${String(booking._id)}.ics"`)
    return res.send(ics)
  } catch (err) {
    const status = err.statusCode || 500
    return res.status(status).json({ error: err.message || "Failed to generate ICS" })
  }
}

async function postBooking(req, res) {
  try {
    console.log("debug booking content-type", req.headers["content-type"])
    console.log("debug booking body", req.body)

    const userId = String(req.header("x-user-id") || "").trim()
    if (!userId) return res.status(401).json({ error: "Missing x-user-id header for dev auth" })

    const chatId = req.params.id
    const out = await createBooking({ chatId, userId, payload: req.body })
    return res.json({ booking: out.booking, message: out.bookingMessage })
  } catch (err) {
    const status = err.statusCode || 500
    return res.status(status).json({ error: err.message || "Failed to create booking" })
  }
}

async function patchBooking(req, res) {
  try {
    const userId = String(req.header("x-user-id") || "").trim()
    if (!userId) return res.status(401).json({ error: "Missing x-user-id header for dev auth" })

    const bookingId = req.params.id
    const { action, patch } = req.body || {}
    const out = await updateBooking({ bookingId, userId, action, patch })
    return res.json({ booking: out.booking, message: out.bookingMessage })
  } catch (err) {
    const status = err.statusCode || 500
    return res.status(status).json({ error: err.message || "Failed to update booking" })
  }
}

module.exports = { postBooking, patchBooking, getBookingIcs }

