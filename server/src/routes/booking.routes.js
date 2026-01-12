const express = require("express")
const { postBooking, patchBooking, getBookingIcs } = require("../controllers/booking.controller")

const router = express.Router()

router.post("/chats/:id/bookings", postBooking)
router.patch("/bookings/:id", patchBooking)
router.get("/bookings/:id/ics", getBookingIcs)

module.exports = router
