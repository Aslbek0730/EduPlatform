const mongoose = require("mongoose");
const Chat = require("../models/Chat");
const Parent = require("../models/Parent");
const Student = require("../models/Student");
const Teacher = require("../models/Teacher");
const Group = require("../models/Group");
const { errorResponse } = require("../middleware/error");

const parsePagination = (query) => {
  const page = Math.max(parseInt(query.page || "1", 10), 1);
  const limit = Math.min(Math.max(parseInt(query.limit || "20", 10), 1), 100);
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

const toObjectId = (value) => new mongoose.Types.ObjectId(value);
const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

const getChat = async (req, res, next) => {
  try {
    const { studentId } = req.query;
    if (!studentId) {
      return errorResponse(res, 400, "MISSING_PARAMS", "Missing query params");
    }
    if (![studentId].every(isValidObjectId)) {
      return errorResponse(res, 400, "INVALID_PARAMS", "Invalid query params");
    }

    const centerId = req.user.centerId;
    const student = await Student.findOne({ _id: studentId, centerId }).lean();
    if (!student || !student.groupId) {
      return errorResponse(res, 404, "STUDENT_NOT_FOUND", "Student not found");
    }
    if (!student.isActive) {
      return errorResponse(res, 409, "ENTITY_ARCHIVED", "Student is archived");
    }

    const group = await Group.findOne({
      _id: student.groupId,
      centerId
    }).lean();
    if (!group || !group.teacherId) {
      return errorResponse(res, 403, "PERMISSION_DENIED", "Teacher not assigned to student");
    }
    if (!group.isActive) {
      return errorResponse(res, 409, "ENTITY_ARCHIVED", "Group is archived");
    }

    const teacherId = group.teacherId;
    const parentId = student.parentId;

    if (req.user.role === "teacher") {
      if (!req.user.teacherId || String(req.user.teacherId) !== String(teacherId)) {
        return errorResponse(res, 403, "PERMISSION_DENIED", "Teacher mismatch");
      }
    }
    if (req.user.role === "parent") {
      if (!req.user.parentId || String(req.user.parentId) !== String(parentId)) {
        return errorResponse(res, 403, "PERMISSION_DENIED", "Parent mismatch");
      }
    }

    const teacher = await Teacher.findOne({ _id: teacherId, centerId }).lean();
    if (!teacher) {
      return errorResponse(res, 404, "TEACHER_NOT_FOUND", "Teacher not found");
    }
    if (!teacher.isActive || !teacher.active) {
      return errorResponse(res, 409, "ENTITY_ARCHIVED", "Teacher is archived");
    }
    const parent = await Parent.findOne({ _id: parentId, centerId }).lean();
    if (!parent) {
      return errorResponse(res, 404, "PARENT_NOT_FOUND", "Parent not found");
    }
    if (!parent.isActive) {
      return errorResponse(res, 409, "ENTITY_ARCHIVED", "Parent is archived");
    }

    const { page, limit, skip } = parsePagination(req.query);
    const [result] = await Chat.aggregate([
      {
        $match: {
          parentId: toObjectId(parentId),
          teacherId: toObjectId(teacherId),
          studentId: toObjectId(studentId),
          centerId: toObjectId(centerId)
        }
      },
      {
        $project: {
          parentId: 1,
          teacherId: 1,
          studentId: 1,
          centerId: 1,
          totalMessages: { $size: "$messages" },
          messages: { $slice: ["$messages", skip, limit] }
        }
      }
    ]);

    if (!result) {
      return res.json(null);
    }
    res.json({ page, limit, ...result });
  } catch (err) {
    next(err);
  }
};

const postMessage = async (req, res, next) => {
  try {
    const { studentId, senderRole, text } = req.body;
    const centerId = req.user.centerId;

    if (!["teacher", "parent"].includes(senderRole)) {
      return errorResponse(res, 403, "PERMISSION_DENIED", "Invalid sender role");
    }

    const student = await Student.findOne({ _id: studentId, centerId }).lean();
    if (!student || !student.groupId) {
      return errorResponse(res, 404, "STUDENT_NOT_FOUND", "Student not found");
    }
    if (!student.isActive) {
      return errorResponse(res, 409, "ENTITY_ARCHIVED", "Student is archived");
    }

    const group = await Group.findOne({ _id: student.groupId, centerId }).lean();
    if (!group || !group.teacherId) {
      return errorResponse(res, 403, "PERMISSION_DENIED", "Teacher not assigned to student");
    }
    if (!group.isActive) {
      return errorResponse(res, 409, "ENTITY_ARCHIVED", "Group is archived");
    }

    const teacherId = group.teacherId;
    const parentId = student.parentId;
    if (!parentId) {
      return errorResponse(res, 400, "PARENT_MISSING", "Parent not linked to student");
    }

    if (senderRole === "teacher") {
      if (!req.user.teacherId || String(req.user.teacherId) !== String(teacherId)) {
        return errorResponse(res, 403, "PERMISSION_DENIED", "Teacher mismatch");
      }
    }

    if (senderRole === "parent") {
      if (!req.user.parentId || String(req.user.parentId) !== String(parentId)) {
        return errorResponse(res, 403, "PERMISSION_DENIED", "Parent mismatch");
      }
    }

    const teacher = await Teacher.findOne({ _id: teacherId, centerId }).lean();
    const parent = await Parent.findOne({ _id: parentId, centerId }).lean();
    if (!teacher || !parent) {
      return errorResponse(res, 404, "CHAT_PARTICIPANTS_NOT_FOUND", "Chat participants not found");
    }
    if (!teacher.isActive || !teacher.active || !parent.isActive) {
      return errorResponse(res, 409, "ENTITY_ARCHIVED", "Chat participant is archived");
    }

    const chat = await Chat.findOneAndUpdate(
      { parentId, teacherId, studentId, centerId },
      { $push: { messages: { senderRole, text } } },
      { new: true, upsert: true }
    );

    res.status(201).json(chat);
  } catch (err) {
    next(err);
  }
};

const listChats = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;
    const centerObjectId = isValidObjectId(centerId) ? toObjectId(centerId) : centerId;
    const { page, limit, skip } = parsePagination(req.query);

    if (req.user.role === "teacher") {
      if (!req.user.teacherId) {
        return errorResponse(res, 403, "TEACHER_PROFILE_MISSING", "Teacher profile missing");
      }
      const teacher = await Teacher.findOne({
        _id: req.user.teacherId,
        centerId
      }).lean();
      if (!teacher || !teacher.isActive || !teacher.active) {
        return errorResponse(res, 409, "ENTITY_ARCHIVED", "Teacher is archived");
      }
      const chats = await Chat.aggregate([
        { $match: { centerId: centerObjectId, teacherId: toObjectId(req.user.teacherId) } },
        { $sort: { updatedAt: -1 } },
        { $skip: skip },
        { $limit: limit },
        {
          $project: {
            parentId: 1,
            teacherId: 1,
            studentId: 1,
            updatedAt: 1,
            lastMessage: { $arrayElemAt: ["$messages", -1] }
          }
        }
      ]);
      return res.json({ page, limit, items: chats });
    }

    if (req.user.role === "parent") {
      if (!req.user.parentId) {
        return errorResponse(res, 403, "PARENT_PROFILE_MISSING", "Parent profile missing");
      }
      const parent = await Parent.findOne({
        _id: req.user.parentId,
        centerId
      }).lean();
      if (!parent || !parent.isActive) {
        return errorResponse(res, 409, "ENTITY_ARCHIVED", "Parent is archived");
      }
      const chats = await Chat.aggregate([
        { $match: { centerId: centerObjectId, parentId: toObjectId(req.user.parentId) } },
        { $sort: { updatedAt: -1 } },
        { $skip: skip },
        { $limit: limit },
        {
          $project: {
            parentId: 1,
            teacherId: 1,
            studentId: 1,
            updatedAt: 1,
            lastMessage: { $arrayElemAt: ["$messages", -1] }
          }
        }
      ]);
      return res.json({ page, limit, items: chats });
    }

    if (req.user.role === "admin") {
      const filter = { centerId };
      if (req.query.teacherId) {
        filter.teacherId = req.query.teacherId;
      }
      const chats = await Chat.find(filter)
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();
      return res.json({ page, limit, items: chats });
    }

    return errorResponse(res, 403, "PERMISSION_DENIED", "Access denied");
  } catch (err) {
    next(err);
  }
};

module.exports = { getChat, postMessage, listChats };
