const express = require("express")
const { getCalendar } = require("../controllers/calendar.controller")

const router = express.Router()

router.get("/calendar", getCalendar)

module.exports = router
