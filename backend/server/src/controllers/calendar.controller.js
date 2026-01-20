const { listCalendar } = require("../services/calendar.service")

async function getCalendar(req, res) {
  try {
    const userId = String(req.header("x-user-id") || "").trim()
    if (!userId) return res.status(401).json({ error: "Missing x-user-id header for dev auth" })

    const from = req.query.from
    const to = req.query.to

    const out = await listCalendar({ userId, from, to })
    return res.json({ items: out.items })
  } catch (err) {
    const status = err.statusCode || 500
    return res.status(status).json({ error: err.message || "Failed to load calendar" })
  }
}

module.exports = { getCalendar }
