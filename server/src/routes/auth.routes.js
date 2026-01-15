const express = require("express");
const router = express.Router();

const {
  requestLoginCode,
  verifyLoginCode,
} = require("../controllers/auth.controller");

router.post("/request-code", requestLoginCode);
router.post("/verify-code", verifyLoginCode);

module.exports = router;
