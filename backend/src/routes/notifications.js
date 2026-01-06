const express = require("express");
const {
  listNotifications,
  markRead,
  unreadCount
} = require("../controllers/notificationsController");
const { authRequired, requireRole } = require("../middleware/auth");

const router = express.Router();

router.get("/", authRequired, requireRole("teacher", "admin", "parent"), listNotifications);
router.get(
  "/unread-count",
  authRequired,
  requireRole("teacher", "admin", "parent"),
  unreadCount
);
router.patch("/:id/read", authRequired, requireRole("teacher", "admin", "parent"), markRead);

module.exports = router;
