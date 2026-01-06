const express = require("express");
const {
  createTeacher,
  listTeachers,
  updateTeacher,
  removeTeacher
} = require("../controllers/teachersController");
const { authRequired, requireRole } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { teacherCreateSchema, teacherUpdateSchema } = require("../validation/schemas");

const router = express.Router();

router.get("/", authRequired, requireRole("admin"), listTeachers);
router.post("/", authRequired, requireRole("admin"), validate(teacherCreateSchema), createTeacher);
router.put("/:id", authRequired, requireRole("admin"), validate(teacherUpdateSchema), updateTeacher);
router.delete("/:id", authRequired, requireRole("admin"), removeTeacher);

module.exports = router;
