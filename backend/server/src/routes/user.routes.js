const express = require("express");
const { updateUser, getUser, searchUserByEmail } = require("../controllers/user.controller");
const router = express.Router();

router.get("/users/search", searchUserByEmail);
router.get("/users/:id", getUser);
router.patch("/users/:id", updateUser);

module.exports = router;