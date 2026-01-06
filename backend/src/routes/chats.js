const express = require("express");
const { getChat, postMessage, listChats } = require("../controllers/chatsController");
const { authRequired, requireRole } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { chatMessageSchema } = require("../validation/schemas");

const router = express.Router();

router.get("/", authRequired, requireRole("teacher", "parent"), getChat);
router.get("/list", authRequired, requireRole("teacher", "admin", "parent"), listChats);
router.post(
  "/",
  authRequired,
  requireRole("teacher", "parent"),
  validate(chatMessageSchema),
  postMessage
);

module.exports = router;
