const bcrypt = require("bcryptjs");
const Parent = require("../models/Parent");
const Student = require("../models/Student");
const User = require("../models/User");
const { errorResponse } = require("../middleware/error");

const createParent = async (req, res, next) => {
  try {
    const { phone, email, password, studentIds } = req.body;
    const centerId = req.user.centerId;

    const existingUser = await User.findOne({
      $or: [{ phone }, ...(email ? [{ email }] : [])]
    }).lean();
    if (existingUser) {
      return errorResponse(res, 409, "USER_EXISTS", "User already exists");
    }

    const students = await Student.find({
      _id: { $in: studentIds },
      centerId,
      isActive: true
    }).lean();
    if (students.length !== studentIds.length) {
      return errorResponse(res, 400, "INVALID_STUDENTS", "Invalid student list");
    }

    let parent = await Parent.findOne({ phone, centerId });
    if (parent && !parent.isActive) {
      return errorResponse(res, 409, "ENTITY_ARCHIVED", "Parent is archived");
    }

    if (!parent) {
      parent = await Parent.create({ phone, centerId, students: [] });
    }

    await Parent.updateOne(
      { _id: parent._id },
      { $addToSet: { students: { $each: studentIds } } }
    );

    await Student.updateMany(
      { _id: { $in: studentIds }, centerId },
      { parentId: parent._id, parentPhone: phone }
    );

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      role: "parent",
      email,
      phone,
      passwordHash,
      centerId,
      parentId: parent._id
    });

    res.status(201).json({
      parentId: parent._id,
      userId: user._id
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { createParent };
