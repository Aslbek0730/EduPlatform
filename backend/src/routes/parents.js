const express = require("express");
const { createParent } = require("../controllers/parentsController");
const { authRequired, requireRole } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { parentCreateSchema } = require("../validation/schemas");

const router = express.Router();

router.post("/", authRequired, requireRole("admin"), validate(parentCreateSchema), createParent);

module.exports = router;
