const { handleScan } = require("../services/scan.service")

async function postScan(req, res) {
  try {
    const scannerUserId = String(req.header("x-user-id") || "").trim()
    if (!scannerUserId) {
      return res.status(401).json({ error: "Missing x-user-id header for dev auth" })
    }
    
    const { scannedUserToken } = req.body || {}
    
    console.log("=== SCAN DEBUG ===");
    console.log("scannerUserId:", scannerUserId);
    console.log("scannedUserToken:", scannedUserToken);
    console.log("==================");
    
    const out = await handleScan({ scannerUserId, scannedUserToken })
    
    console.log("=== SCAN SUCCESS ===");
    console.log("Result:", out);
    console.log("====================");
    
    return res.json(out)
  } catch (err) {
    console.error("=== SCAN ERROR ===");
    console.error("Error message:", err.message);
    console.error("Error stack:", err.stack);
    console.error("==================");
    
    const status = err.statusCode || 500
    return res.status(status).json({ error: err.message || "Scan failed" })
  }
}

module.exports = { postScan }