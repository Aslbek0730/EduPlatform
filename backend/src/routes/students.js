const express = require("express");
const {
  createStudent,
  listStudents,
  updateStudent,
  removeStudent
} = require("../controllers/studentsController");
const { authRequired, requireRole } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { studentCreateSchema, studentUpdateSchema } = require("../validation/schemas");

const router = express.Router();

router.get("/", authRequired, requireRole("admin", "teacher", "parent"), listStudents);
router.post("/", authRequired, requireRole("admin"), validate(studentCreateSchema), createStudent);
router.put("/:id", authRequired, requireRole("admin"), validate(studentUpdateSchema), updateStudent);
router.delete("/:id", authRequired, requireRole("admin"), removeStudent);

module.exports = router;
