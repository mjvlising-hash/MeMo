
const express = require("express")
const cors = require("cors")
const scanRoutes = require("./routes/scan.routes")
const messageRoutes = require("./routes/message.routes")
const bookingRoutes = require("./routes/booking.routes")
const calendarRoutes = require("./routes/calendar.routes")
const authRoutes = require("./routes/auth.routes");
const aiRoutes = require("./routes/ai.routes");
const devRoutes = require("./routes/dev.routes");
const aiDebugRoutes = require("./routes/ai.debug.routes");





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
  app.use("/api/auth", authRoutes);
  app.use("/api/ai", aiRoutes);

  if (process.env.NODE_ENV !== "production") {
  app.use(devRoutes);
  }
  if (process.env.NODE_ENV !== "production") {
  app.use(aiDebugRoutes);
  }





  return app
}

module.exports = { createApp }
