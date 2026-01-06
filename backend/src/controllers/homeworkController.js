const HomeworkReport = require("../models/HomeworkReport");
const Student = require("../models/Student");
const Group = require("../models/Group");
const Teacher = require("../models/Teacher");
const { createNotification } = require("../services/notificationService");
const { errorResponse } = require("../middleware/error");

const normalizeDate = (value) => {
  const date = new Date(value);
  date.setUTCHours(0, 0, 0, 0);
  return date;
};

const parsePagination = (query) => {
  const page = Math.max(parseInt(query.page || "1", 10), 1);
  const limit = Math.min(Math.max(parseInt(query.limit || "50", 10), 1), 200);
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

const submitHomework = async (req, res, next) => {
  try {
    const { studentId, subjectId, groupId, completed, rating, comment, date } = req.body;
    const centerId = req.user.centerId;
    const teacherId = req.user.teacherId;
    const normalizedDate = normalizeDate(date);

    if (!teacherId) {
      return errorResponse(res, 403, "TEACHER_PROFILE_MISSING", "Teacher profile missing");
    }

    if (!completed && !comment) {
      return errorResponse(
        res,
        400,
        "HOMEWORK_COMMENT_REQUIRED",
        "Comment required when not completed"
      );
    }

    const teacher = await Teacher.findOne({
      _id: teacherId,
      centerId,
      isActive: true
    }).lean();
    if (!teacher || !teacher.active) {
      return errorResponse(res, 403, "TEACHER_INACTIVE", "Teacher is not active");
    }

    const student = await Student.findOne({
      _id: studentId,
      centerId,
      isActive: true
    }).lean();
    if (!student) {
      const existingStudent = await Student.findOne({ _id: studentId, centerId }).lean();
      if (existingStudent && !existingStudent.isActive) {
        return errorResponse(res, 409, "ENTITY_ARCHIVED", "Student is archived");
      }
      return errorResponse(res, 404, "STUDENT_NOT_FOUND", "Student not found");
    }

    const group = await Group.findOne({ _id: groupId, centerId }).lean();
    if (!group) {
      return errorResponse(res, 404, "GROUP_NOT_FOUND", "Group not found");
    }
    if (!group.isActive) {
      return errorResponse(res, 409, "ENTITY_ARCHIVED", "Group is archived");
    }
    if (String(group.teacherId) !== String(teacherId)) {
      return errorResponse(res, 403, "PERMISSION_DENIED", "Group access denied");
    }

    if (String(student.groupId) !== String(groupId)) {
      return errorResponse(res, 400, "STUDENT_NOT_IN_GROUP", "Student not in group");
    }

    const existing = await HomeworkReport.findOne({
      centerId,
      studentId,
      groupId,
      date: normalizedDate
    }).lean();
    if (existing) {
      return errorResponse(res, 409, "HOMEWORK_DUPLICATE", "Homework report already exists");
    }

    const report = await HomeworkReport.create({
      studentId,
      subjectId,
      groupId,
      completed,
      rating,
      comment,
      teacherId,
      date: normalizedDate,
      centerId
    });

    if (!completed) {
      await createNotification({
        parentId: student.parentId,
        studentId: student._id,
        type: "homework_not_done",
        message: `${student.firstName} did not complete homework. ${comment || ""}`.trim(),
        centerId
      });
    } else if (rating && rating <= 2) {
      await createNotification({
        parentId: student.parentId,
        studentId: student._id,
        type: "low_rating",
        message: `${student.firstName} received a low rating (${rating}).`,
        centerId
      });
    }

    res.status(201).json(report);
  } catch (err) {
    next(err);
  }
};

const updateHomework = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;
    const teacherId = req.user.teacherId;

    const report = await HomeworkReport.findOne({ _id: req.params.id, centerId });
    if (!report) {
      return errorResponse(res, 404, "HOMEWORK_NOT_FOUND", "Report not found");
    }
    const [group, student] = await Promise.all([
      Group.findOne({ _id: report.groupId, centerId }).lean(),
      Student.findOne({ _id: report.studentId, centerId }).lean()
    ]);
    if (!group || !student) {
      return errorResponse(res, 404, "ENTITY_NOT_FOUND", "Related entity not found");
    }
    if (!group.isActive || !student.isActive) {
      return errorResponse(res, 409, "ENTITY_ARCHIVED", "Related entity is archived");
    }

    if (req.user.role === "teacher") {
      if (!teacherId || String(report.teacherId) !== String(teacherId)) {
        return errorResponse(res, 403, "PERMISSION_DENIED", "Access denied");
      }
      const teacher = await Teacher.findOne({ _id: teacherId, centerId }).lean();
      if (!teacher || !teacher.isActive || !teacher.active) {
        return errorResponse(res, 409, "ENTITY_ARCHIVED", "Teacher is archived");
      }
      const now = new Date();
      const sameDay =
        report.date.getUTCFullYear() === now.getUTCFullYear() &&
        report.date.getUTCMonth() === now.getUTCMonth() &&
        report.date.getUTCDate() === now.getUTCDate();
      if (!sameDay) {
        return errorResponse(
          res,
          403,
          "HOMEWORK_EDIT_WINDOW_EXPIRED",
          "Edit window closed"
        );
      }
    }

    if (!req.body.completed && !req.body.comment) {
      return errorResponse(
        res,
        400,
        "HOMEWORK_COMMENT_REQUIRED",
        "Comment required when not completed"
      );
    }

    report.completed = req.body.completed;
    report.rating = req.body.rating;
    report.comment = req.body.comment;
    await report.save();

    res.json(report);
  } catch (err) {
    next(err);
  }
};

const listByGroup = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;
    const teacherId = req.user.teacherId;
    const includeArchived =
      req.user.role === "admin" && req.query.includeArchived === "true";
    const { page, limit, skip } = parsePagination(req.query);

    const group = await Group.findOne({ _id: req.params.groupId, centerId }).lean();
    if (!group) {
      return errorResponse(res, 404, "GROUP_NOT_FOUND", "Group not found");
    }
    if (!group.isActive && !includeArchived) {
      return errorResponse(res, 409, "ENTITY_ARCHIVED", "Group is archived");
    }
    if (req.user.role === "teacher") {
      if (!teacherId || String(group.teacherId) !== String(teacherId)) {
        return errorResponse(res, 403, "PERMISSION_DENIED", "Access denied");
      }
    }

    const filter = { centerId, groupId: group._id };
    if (req.query.from) {
      filter.date = { ...(filter.date || {}), $gte: normalizeDate(req.query.from) };
    }
    if (req.query.to) {
      filter.date = { ...(filter.date || {}), $lte: normalizeDate(req.query.to) };
    }

    const items = await HomeworkReport.find(filter)
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    res.json({ page, limit, items });
  } catch (err) {
    next(err);
  }
};

const listByStudent = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;
    const teacherId = req.user.teacherId;
    const includeArchived =
      req.user.role === "admin" && req.query.includeArchived === "true";
    const { page, limit, skip } = parsePagination(req.query);

    const student = await Student.findOne({
      _id: req.params.studentId,
      centerId
    }).lean();
    if (!student) {
      return errorResponse(res, 404, "STUDENT_NOT_FOUND", "Student not found");
    }
    if (!student.isActive && !includeArchived) {
      return errorResponse(res, 409, "ENTITY_ARCHIVED", "Student is archived");
    }
    if (req.user.role === "teacher") {
      if (!teacherId || !student.groupId) {
        return errorResponse(res, 403, "PERMISSION_DENIED", "Access denied");
      }
      const group = await Group.findOne({
        _id: student.groupId,
        centerId,
        teacherId
      }).lean();
      if (!group) {
        return errorResponse(res, 403, "PERMISSION_DENIED", "Access denied");
      }
    }
    if (req.user.role === "parent") {
      if (!req.user.parentId || String(student.parentId) !== String(req.user.parentId)) {
        return errorResponse(res, 403, "PERMISSION_DENIED", "Access denied");
      }
    }

    const filter = { centerId, studentId: student._id };
    if (req.query.from) {
      filter.date = { ...(filter.date || {}), $gte: normalizeDate(req.query.from) };
    }
    if (req.query.to) {
      filter.date = { ...(filter.date || {}), $lte: normalizeDate(req.query.to) };
    }

    const items = await HomeworkReport.find(filter)
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    res.json({ page, limit, items });
  } catch (err) {
    next(err);
  }
};

module.exports = { submitHomework, updateHomework, listByGroup, listByStudent };
