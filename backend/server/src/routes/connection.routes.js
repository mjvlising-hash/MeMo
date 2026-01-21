const express = require("express");
const { getUserConnections } = require("../controllers/connection.controller");
const router = express.Router();

router.get("/connections", getUserConnections);

module.exports = router;