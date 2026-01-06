const express = require("express");
const {
  overview,
  adminSummary,
  attendanceByGroup,
  homeworkByGroup,
  billingSummary,
  billingSnapshot,
  studentPerformance
} = require("../controllers/reportsController");
const { authRequired, requireRole } = require("../middleware/auth");

const router = express.Router();

router.get("/overview", authRequired, requireRole("admin", "teacher"), overview);
router.get("/admin/summary", authRequired, requireRole("admin"), adminSummary);
router.get("/admin/attendance-by-group", authRequired, requireRole("admin"), attendanceByGroup);
router.get("/admin/homework-by-group", authRequired, requireRole("admin"), homeworkByGroup);
router.get("/admin/billing", authRequired, requireRole("admin"), billingSummary);
router.get(
  "/admin/billing/:year/:month",
  authRequired,
  requireRole("admin"),
  billingSnapshot
);
router.get(
  "/student/:id/performance",
  authRequired,
  requireRole("admin", "teacher", "parent"),
  studentPerformance
);

module.exports = router;
