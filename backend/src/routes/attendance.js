const express = require("express");
const {
  markAttendance,
  updateAttendance,
  listByGroup,
  listByStudent
} = require("../controllers/attendanceController");
const { authRequired, requireRole } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { attendanceSchema, attendanceUpdateSchema } = require("../validation/schemas");

const router = express.Router();

router.post("/", authRequired, requireRole("teacher"), validate(attendanceSchema), markAttendance);
router.get(
  "/group/:groupId",
  authRequired,
  requireRole("admin", "teacher"),
  listByGroup
);
router.get(
  "/student/:studentId",
  authRequired,
  requireRole("admin", "teacher", "parent"),
  listByStudent
);
router.patch(
  "/:id",
  authRequired,
  requireRole("teacher", "admin"),
  validate(attendanceUpdateSchema),
  updateAttendance
);

module.exports = router;
