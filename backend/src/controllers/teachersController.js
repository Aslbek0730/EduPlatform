const bcrypt = require("bcryptjs");
const Teacher = require("../models/Teacher");
const Group = require("../models/Group");
const User = require("../models/User");
const { errorResponse } = require("../middleware/error");

const createTeacher = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;
    const { email, phone, password, ...teacherPayload } = req.body;

    if ((email || phone) && !password) {
      return errorResponse(res, 400, "PASSWORD_REQUIRED", "Password is required");
    }

    if (email || phone) {
      const orFilters = [];
      if (email) orFilters.push({ email });
      if (phone) orFilters.push({ phone });
      const existing = await User.findOne({ $or: orFilters }).lean();
      if (existing) {
        return errorResponse(res, 409, "USER_EXISTS", "User already exists");
      }
    }

    if (req.body.groups && req.body.groups.length > 0) {
      const groupCount = await Group.countDocuments({
        centerId,
        _id: { $in: req.body.groups },
        isActive: true
      });
      if (groupCount !== req.body.groups.length) {
        return errorResponse(res, 400, "INVALID_GROUP_ASSIGNMENT", "Invalid group assignment");
      }
    }
    const teacher = await Teacher.create({ ...teacherPayload, centerId });

    if (email || phone) {
      const passwordHash = await bcrypt.hash(password, 10);
      const user = await User.create({
        role: "teacher",
        email,
        phone,
        passwordHash,
        centerId,
        teacherId: teacher._id
      });
      teacher.userId = user._id;
      await teacher.save();
    }
    res.status(201).json(teacher);
  } catch (err) {
    next(err);
  }
};

const listTeachers = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;
    const includeArchived =
      req.user.role === "admin" && req.query.includeArchived === "true";
    const filter = { centerId };
    if (!includeArchived) {
      filter.isActive = true;
    }
    const teachers = await Teacher.find(filter).lean();
    res.json(teachers);
  } catch (err) {
    next(err);
  }
};

const updateTeacher = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;
    if (req.body.groups && req.body.groups.length > 0) {
      const groupCount = await Group.countDocuments({
        centerId,
        _id: { $in: req.body.groups },
        isActive: true
      });
      if (groupCount !== req.body.groups.length) {
        return errorResponse(res, 400, "INVALID_GROUP_ASSIGNMENT", "Invalid group assignment");
      }
    }
    if (req.body.active === false) {
      const activeGroups = await Group.countDocuments({
        centerId,
        teacherId: req.params.id,
        isActive: true
      });
      if (activeGroups > 0) {
        return errorResponse(res, 409, "TEACHER_HAS_ACTIVE_GROUPS", "Teacher has active groups");
      }
    }
    const teacher = await Teacher.findOneAndUpdate(
      { _id: req.params.id, centerId },
      req.body,
      { new: true }
    );
    if (!teacher) {
      return errorResponse(res, 404, "TEACHER_NOT_FOUND", "Teacher not found");
    }
    res.json(teacher);
  } catch (err) {
    next(err);
  }
};

const removeTeacher = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;
    const teacher = await Teacher.findOne({ _id: req.params.id, centerId });
    if (!teacher) {
      return errorResponse(res, 404, "TEACHER_NOT_FOUND", "Teacher not found");
    }
    if (!teacher.isActive) {
      return errorResponse(res, 409, "ENTITY_ARCHIVED", "Teacher is already archived");
    }
    const activeGroups = await Group.countDocuments({
      centerId,
      teacherId: teacher._id,
      isActive: true
    });
    if (activeGroups > 0) {
      return errorResponse(res, 409, "TEACHER_HAS_ACTIVE_GROUPS", "Teacher has active groups");
    }
    teacher.isActive = false;
    teacher.archivedAt = new Date();
    await teacher.save();
    res.json({ message: "Archived" });
  } catch (err) {
    next(err);
  }
};

module.exports = { createTeacher, listTeachers, updateTeacher, removeTeacher };
