const express = require("express");
const {
  listUsers,
  getMe,
  updateMe,
  updatePassword
} = require("../controllers/usersController");
const { authRequired, requireRole } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { userUpdateSchema, userPasswordSchema } = require("../validation/schemas");

const router = express.Router();

router.get("/me", authRequired, getMe);
router.put("/me", authRequired, validate(userUpdateSchema), updateMe);
router.put("/me/password", authRequired, validate(userPasswordSchema), updatePassword);
router.get("/", authRequired, requireRole("admin"), listUsers);

module.exports = router;
