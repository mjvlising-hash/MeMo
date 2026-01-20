const express = require("express")
const { postScan } = require("../controllers/scan.controller")

const router = express.Router()

router.post("/scan", postScan)

module.exports = router
