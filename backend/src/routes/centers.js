const express = require("express");
const { getCenter } = require("../controllers/centersController");
const { authRequired } = require("../middleware/auth");

const router = express.Router();

router.get("/me", authRequired, getCenter);

module.exports = router;
