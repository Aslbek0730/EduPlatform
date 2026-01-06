const express = require("express");
const {
  createGroup,
  listGroups,
  updateGroup,
  addStudentToGroup,
  removeStudentFromGroup,
  removeGroup
} = require("../controllers/groupsController");
const { authRequired, requireRole } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const {
  groupCreateSchema,
  groupUpdateSchema,
  groupStudentSchema
} = require("../validation/schemas");

const router = express.Router();

router.get("/", authRequired, requireRole("admin", "teacher", "parent"), listGroups);
router.post("/", authRequired, requireRole("admin"), validate(groupCreateSchema), createGroup);
router.put("/:id", authRequired, requireRole("admin"), validate(groupUpdateSchema), updateGroup);
router.post(
  "/:id/students",
  authRequired,
  requireRole("admin"),
  validate(groupStudentSchema),
  addStudentToGroup
);
router.delete(
  "/:id/students",
  authRequired,
  requireRole("admin"),
  validate(groupStudentSchema),
  removeStudentFromGroup
);
router.delete("/:id", authRequired, requireRole("admin"), removeGroup);

module.exports = router;
