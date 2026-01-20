const express = require("express");
const router = express.Router();

router.get("/dev/gemini/models", async (req, res) => {
  try {
    const key = process.env.GEMINI_API_KEY;
    if (!key) return res.status(400).json({ message: "Missing GEMINI_API_KEY" });

    // v1 models list
    const url = `https://generativelanguage.googleapis.com/v1/models?key=${encodeURIComponent(
      key
    )}`;

    const resp = await fetch(url);
    const data = await resp.json();

    if (!resp.ok) {
      return res.status(resp.status).json(data);
    }

    // return simplified list for readability
    const models = (data.models || []).map((m) => ({
      name: m.name, // e.g. "models/gemini-1.5-flash"
      supportedGenerationMethods: m.supportedGenerationMethods,
    }));

    res.json({ count: models.length, models });
  } catch (err) {
    console.error("list models error:", err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
