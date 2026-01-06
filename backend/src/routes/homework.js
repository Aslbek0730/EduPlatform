const express = require("express");
const {
  submitHomework,
  updateHomework,
  listByGroup,
  listByStudent
} = require("../controllers/homeworkController");
const { authRequired, requireRole } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { homeworkSchema, homeworkUpdateSchema } = require("../validation/schemas");

const router = express.Router();

router.post("/", authRequired, requireRole("teacher"), validate(homeworkSchema), submitHomework);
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
  validate(homeworkUpdateSchema),
  updateHomework
);

module.exports = router;
