const express = require("express")
const cors = require("cors")
const scanRoutes = require("./routes/scan.routes")
const messageRoutes = require("./routes/message.routes")
const bookingRoutes = require("./routes/booking.routes")
const calendarRoutes = require("./routes/calendar.routes")

function createApp() {
  const app = express()

  app.use(cors())
  app.use(express.json())
  app.use(express.urlencoded({ extended: false }))
  app.use(calendarRoutes)

  app.get("/health", (req, res) => res.json({ ok: true }))

  app.use(scanRoutes)
  app.use(messageRoutes)
  app.use(bookingRoutes)

  return app
}

module.exports = { createApp }
