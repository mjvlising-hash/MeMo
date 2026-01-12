const { handleScan } = require("../services/scan.service")

async function postScan(req, res) {
  try {
    const scannerUserId = String(req.header("x-user-id") || "").trim()
    if (!scannerUserId) {
      return res.status(401).json({ error: "Missing x-user-id header for dev auth" })
    }

    const { scannedUserToken } = req.body || {}
    const out = await handleScan({ scannerUserId, scannedUserToken })
    return res.json(out)
  } catch (err) {
    const status = err.statusCode || 500
    return res.status(status).json({ error: err.message || "Scan failed" })
  }
}

module.exports = { postScan }
