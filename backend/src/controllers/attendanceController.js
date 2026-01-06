const Attendance = require("../models/Attendance");
const Student = require("../models/Student");
const Group = require("../models/Group");
const Teacher = require("../models/Teacher");
const { createNotification } = require("../services/notificationService");
const { errorResponse } = require("../middleware/error");

const isSameDay = (left, right) => {
  const a = new Date(left);
  const b = new Date(right);
  return (
    a.getUTCFullYear() === b.getUTCFullYear() &&
    a.getUTCMonth() === b.getUTCMonth() &&
    a.getUTCDate() === b.getUTCDate()
  );
};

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

const markAttendance = async (req, res, next) => {
  try {
    const { groupId, date, records } = req.body;
    const centerId = req.user.centerId;
    const teacherId = req.user.teacherId;
    const normalizedDate = normalizeDate(date);

    if (!teacherId) {
      return errorResponse(res, 403, "TEACHER_PROFILE_MISSING", "Teacher profile missing");
    }

    const teacher = await Teacher.findOne({
      _id: teacherId,
      centerId,
      isActive: true
    }).lean();
    if (!teacher || !teacher.active) {
      return errorResponse(res, 403, "TEACHER_INACTIVE", "Teacher is not active");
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

    const studentIds = records.map((record) => record.studentId);
    const studentsInGroup = await Student.find({
      _id: { $in: studentIds },
      centerId,
      groupId
    })
      .select("_id firstName parentId isActive")
      .lean();
    if (studentsInGroup.some((student) => !student.isActive)) {
      return errorResponse(res, 409, "ENTITY_ARCHIVED", "Student is archived");
    }
    const validStudents = studentsInGroup.filter((student) => student.isActive);
    if (validStudents.length !== studentIds.length) {
      return errorResponse(res, 400, "INVALID_STUDENTS", "Invalid students in list");
    }
    const studentMap = new Map(
      validStudents.map((student) => [String(student._id), student])
    );
    const existing = await Attendance.find({
      centerId,
      groupId,
      date: normalizedDate,
      studentId: { $in: studentIds }
    })
      .select("studentId")
      .lean();
    if (existing.length > 0) {
      return errorResponse(
        res,
        409,
        "ATTENDANCE_DUPLICATE",
        "Attendance already exists for some students"
      );
    }

    const items = await Promise.all(
      records.map(async (record) => {
        const student = studentMap.get(String(record.studentId));
        if (!student) return null;

        const entry = await Attendance.create({
          studentId: record.studentId,
          groupId,
          date: normalizedDate,
          status: record.status,
          teacherId,
          centerId
        });

        if (record.status === "absent") {
          await createNotification({
            parentId: student.parentId,
            studentId: student._id,
            type: "attendance_absent",
            message: `${student.firstName} was absent on ${new Date(date).toDateString()}`,
            centerId
          });
        }

        return entry;
      })
    );

    res.status(201).json(items.filter(Boolean));
  } catch (err) {
    next(err);
  }
};

const updateAttendance = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;
    const teacherId = req.user.teacherId;

    const attendance = await Attendance.findOne({ _id: req.params.id, centerId });
    if (!attendance) {
      return errorResponse(res, 404, "ATTENDANCE_NOT_FOUND", "Attendance not found");
    }
    const [group, student] = await Promise.all([
      Group.findOne({ _id: attendance.groupId, centerId }).lean(),
      Student.findOne({ _id: attendance.studentId, centerId }).lean()
    ]);
    if (!group || !student) {
      return errorResponse(res, 404, "ENTITY_NOT_FOUND", "Related entity not found");
    }
    if (!group.isActive || !student.isActive) {
      return errorResponse(res, 409, "ENTITY_ARCHIVED", "Related entity is archived");
    }

    if (req.user.role === "teacher") {
      if (!teacherId || String(attendance.teacherId) !== String(teacherId)) {
        return errorResponse(res, 403, "PERMISSION_DENIED", "Access denied");
      }
      const teacher = await Teacher.findOne({ _id: teacherId, centerId }).lean();
      if (!teacher || !teacher.isActive || !teacher.active) {
        return errorResponse(res, 409, "ENTITY_ARCHIVED", "Teacher is archived");
      }
      if (!isSameDay(attendance.date, new Date())) {
        return errorResponse(
          res,
          403,
          "ATTENDANCE_EDIT_WINDOW_EXPIRED",
          "Edit window closed"
        );
      }
    }

    attendance.status = req.body.status;
    await attendance.save();
    res.json(attendance);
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

    const items = await Attendance.find(filter)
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

    const items = await Attendance.find(filter)
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    res.json({ page, limit, items });
  } catch (err) {
    next(err);
  }
};

module.exports = { markAttendance, updateAttendance, listByGroup, listByStudent };
