const Group = require("../models/Group");
const Student = require("../models/Student");
const Teacher = require("../models/Teacher");
const { errorResponse } = require("../middleware/error");

const createGroup = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;
    if (req.body.teacherId) {
      const teacher = await Teacher.findOne({
        _id: req.body.teacherId,
        centerId
      }).lean();
      if (!teacher) {
        return errorResponse(res, 400, "INVALID_TEACHER", "Invalid teacherId");
      }
      if (!teacher.isActive || !teacher.active) {
        return errorResponse(res, 409, "ENTITY_ARCHIVED", "Teacher is archived");
      }
    }
    const group = await Group.create({ ...req.body, centerId });
    if (req.body.teacherId) {
      await Teacher.updateOne(
        { _id: req.body.teacherId, centerId },
        { $addToSet: { groups: group._id } }
      );
    }
    res.status(201).json(group);
  } catch (err) {
    next(err);
  }
};

const listGroups = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;
    if (req.user.role === "teacher") {
      if (!req.user.teacherId) {
        return errorResponse(res, 403, "TEACHER_PROFILE_MISSING", "Teacher profile missing");
      }
      const groups = await Group.find({
        centerId,
        teacherId: req.user.teacherId,
        isActive: true
      }).lean();
      return res.json(groups);
    }

    if (req.user.role === "parent") {
      if (!req.user.parentId) {
        return errorResponse(res, 403, "PARENT_PROFILE_MISSING", "Parent profile missing");
      }
      const students = await Student.find({
        centerId,
        parentId: req.user.parentId,
        isActive: true
      }).select("groupId").lean();
      const groupIds = students
        .map((student) => student.groupId)
        .filter((id) => id);
      const groups = await Group.find({
        centerId,
        _id: { $in: groupIds },
        isActive: true
      }).lean();
      return res.json(groups);
    }

    const includeArchived =
      req.user.role === "admin" && req.query.includeArchived === "true";
    const filter = { centerId };
    if (!includeArchived) {
      filter.isActive = true;
    }
    const groups = await Group.find(filter).lean();
    res.json(groups);
  } catch (err) {
    next(err);
  }
};

const updateGroup = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;
    if (req.body.teacherId) {
      const teacher = await Teacher.findOne({
        _id: req.body.teacherId,
        centerId
      }).lean();
      if (!teacher) {
        return errorResponse(res, 400, "INVALID_TEACHER", "Invalid teacherId");
      }
      if (!teacher.isActive || !teacher.active) {
        return errorResponse(res, 409, "ENTITY_ARCHIVED", "Teacher is archived");
      }
    }
    const existing = await Group.findOne({ _id: req.params.id, centerId }).lean();
    if (!existing) {
      return errorResponse(res, 404, "GROUP_NOT_FOUND", "Group not found");
    }

    const group = await Group.findOneAndUpdate(
      { _id: req.params.id, centerId },
      req.body,
      { new: true }
    );

    if (req.body.teacherId && String(existing.teacherId || "") !== String(req.body.teacherId)) {
      if (existing.teacherId) {
        await Teacher.updateOne(
          { _id: existing.teacherId, centerId },
          { $pull: { groups: existing._id } }
        );
      }
      await Teacher.updateOne(
        { _id: req.body.teacherId, centerId },
        { $addToSet: { groups: existing._id } }
      );
    }
    res.json(group);
  } catch (err) {
    next(err);
  }
};

const addStudentToGroup = async (req, res, next) => {
  try {
    const { studentId } = req.body;
    const centerId = req.user.centerId;
    const group = await Group.findOneAndUpdate(
      { _id: req.params.id, centerId, isActive: true },
      { $addToSet: { students: studentId } },
      { new: true }
    );
    if (!group) {
      return errorResponse(res, 404, "GROUP_NOT_FOUND", "Group not found");
    }
    const student = await Student.findOne({
      _id: studentId,
      centerId,
      isActive: true
    }).lean();
    if (!student) {
      return errorResponse(res, 400, "INVALID_STUDENT", "Invalid studentId");
    }
    if (student.groupId && String(student.groupId) !== String(group._id)) {
      await Group.updateOne(
        { _id: student.groupId, centerId },
        { $pull: { students: student._id } }
      );
    }
    await Student.findByIdAndUpdate(studentId, { groupId: group._id });
    res.json(group);
  } catch (err) {
    next(err);
  }
};

const removeStudentFromGroup = async (req, res, next) => {
  try {
    const { studentId } = req.body;
    const centerId = req.user.centerId;
    const group = await Group.findOneAndUpdate(
      { _id: req.params.id, centerId, isActive: true },
      { $pull: { students: studentId } },
      { new: true }
    );
    if (!group) {
      return errorResponse(res, 404, "GROUP_NOT_FOUND", "Group not found");
    }
    await Student.findOneAndUpdate(
      { _id: studentId, centerId, isActive: true },
      { $unset: { groupId: "" } }
    );
    res.json(group);
  } catch (err) {
    next(err);
  }
};

const removeGroup = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;
    const group = await Group.findOne({ _id: req.params.id, centerId });
    if (!group) {
      return errorResponse(res, 404, "GROUP_NOT_FOUND", "Group not found");
    }
    if (!group.isActive) {
      return errorResponse(res, 409, "ENTITY_ARCHIVED", "Group is already archived");
    }
    group.isActive = false;
    group.archivedAt = new Date();
    await group.save();
    if (group.teacherId) {
      await Teacher.updateOne(
        { _id: group.teacherId, centerId },
        { $pull: { groups: group._id } }
      );
    }
    await Student.updateMany(
      { groupId: group._id, centerId },
      { $unset: { groupId: "" } }
    );
    res.json({ message: "Archived" });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createGroup,
  listGroups,
  updateGroup,
  addStudentToGroup,
  removeStudentFromGroup,
  removeGroup
};
