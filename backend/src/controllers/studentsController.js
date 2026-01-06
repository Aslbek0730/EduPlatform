const Student = require("../models/Student");
const Parent = require("../models/Parent");
const Group = require("../models/Group");
const Teacher = require("../models/Teacher");
const { errorResponse } = require("../middleware/error");

const createStudent = async (req, res, next) => {
  try {
    const payload = req.body;
    const centerId = req.user.centerId;

    const parent = await Parent.findOneAndUpdate(
      { phone: payload.parentPhone, centerId },
      { $setOnInsert: { phone: payload.parentPhone, centerId } },
      { upsert: true, new: true }
    );
    if (!parent.isActive) {
      return errorResponse(res, 409, "ENTITY_ARCHIVED", "Parent is archived");
    }

    if (payload.groupId) {
      const group = await Group.findOne({
        _id: payload.groupId,
        centerId,
        isActive: true
      }).lean();
      if (!group) {
        return errorResponse(res, 400, "INVALID_GROUP", "Invalid groupId");
      }
    }

    const student = await Student.create({
      ...payload,
      parentId: parent._id,
      centerId
    });

    parent.students.addToSet(student._id);
    await parent.save();

    if (payload.groupId) {
      await Group.updateOne(
        { _id: payload.groupId, centerId },
        { $addToSet: { students: student._id } }
      );
    }

    res.status(201).json(student);
  } catch (err) {
    next(err);
  }
};

const listStudents = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;

    if (req.user.role === "teacher") {
      if (!req.user.teacherId) {
        return errorResponse(res, 403, "TEACHER_PROFILE_MISSING", "Teacher profile missing");
      }
      const teacher = await Teacher.findOne({
        _id: req.user.teacherId,
        centerId,
        isActive: true
      }).lean();
      if (!teacher) {
        return errorResponse(res, 403, "TEACHER_NOT_FOUND", "Teacher not found");
      }
      const groupIds = await Group.find({
        centerId,
        teacherId: teacher._id,
        isActive: true
      }).distinct("_id");
      const students = await Student.find({
        centerId,
        groupId: { $in: groupIds },
        isActive: true
      }).lean();
      return res.json(students);
    }

    if (req.user.role === "parent") {
      if (!req.user.parentId) {
        return errorResponse(res, 403, "PARENT_PROFILE_MISSING", "Parent profile missing");
      }
      const parent = await Parent.findOne({
        _id: req.user.parentId,
        centerId,
        isActive: true
      }).lean();
      if (!parent) {
        return errorResponse(res, 403, "PARENT_NOT_FOUND", "Parent not found");
      }
      const students = await Student.find({
        centerId,
        parentId: parent._id,
        isActive: true
      }).lean();
      return res.json(students);
    }

    const includeArchived =
      req.user.role === "admin" && req.query.includeArchived === "true";
    const filter = { centerId };
    if (!includeArchived) {
      filter.isActive = true;
    }
    const students = await Student.find(filter).lean();
    res.json(students);
  } catch (err) {
    next(err);
  }
};

const updateStudent = async (req, res, next) => {
  try {
    const payload = req.body;
    const centerId = req.user.centerId;
    let parentId;

    if (payload.parentPhone) {
      const parent = await Parent.findOneAndUpdate(
        { phone: payload.parentPhone, centerId },
        { $setOnInsert: { phone: payload.parentPhone, centerId } },
        { upsert: true, new: true }
      );
      if (!parent.isActive) {
        return errorResponse(res, 409, "ENTITY_ARCHIVED", "Parent is archived");
      }
      parentId = parent._id;
    }

    if (payload.groupId) {
      const group = await Group.findOne({
        _id: payload.groupId,
        centerId,
        isActive: true
      }).lean();
      if (!group) {
        return errorResponse(res, 400, "INVALID_GROUP", "Invalid groupId");
      }
    }

    const existing = await Student.findOne({ _id: req.params.id, centerId }).lean();
    if (!existing) {
      return errorResponse(res, 404, "STUDENT_NOT_FOUND", "Student not found");
    }

    const student = await Student.findOneAndUpdate(
      { _id: req.params.id, centerId },
      { ...payload, ...(parentId ? { parentId } : {}) },
      { new: true }
    );

    if (payload.groupId && String(existing.groupId || "") !== String(payload.groupId)) {
      if (existing.groupId) {
        await Group.updateOne(
          { _id: existing.groupId, centerId },
          { $pull: { students: existing._id } }
        );
      }
      await Group.updateOne(
        { _id: payload.groupId, centerId },
        { $addToSet: { students: existing._id } }
      );
    }

    if (parentId) {
      await Parent.findByIdAndUpdate(parentId, {
        $addToSet: { students: student._id }
      });
    }

    res.json(student);
  } catch (err) {
    next(err);
  }
};

const removeStudent = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;
    const student = await Student.findOne({
      _id: req.params.id,
      centerId
    });
    if (!student) {
      return errorResponse(res, 404, "STUDENT_NOT_FOUND", "Student not found");
    }
    if (!student.isActive) {
      return errorResponse(res, 409, "ENTITY_ARCHIVED", "Student is already archived");
    }

    student.isActive = false;
    student.archivedAt = new Date();
    if (student.groupId) {
      await Group.updateOne(
        { _id: student.groupId, centerId },
        { $pull: { students: student._id } }
      );
      student.groupId = undefined;
    }
    await student.save();

    res.json({ message: "Archived" });
  } catch (err) {
    next(err);
  }
};

module.exports = { createStudent, listStudents, updateStudent, removeStudent };
