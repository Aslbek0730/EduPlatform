const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Parent = require("../models/Parent");
const Student = require("../models/Student");
const { errorResponse } = require("../middleware/error");

const signToken = (user) => {
  return jwt.sign(
    {
      userId: user._id,
      role: user.role,
      centerId: user.centerId,
      teacherId: user.teacherId,
      parentId: user.parentId
    },
    process.env.JWT_SECRET || "dev_secret",
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

const toUserResponse = (user) => {
  if (!user) return null;
  return {
    _id: user._id,
    role: user.role,
    email: user.email,
    phone: user.phone,
    centerId: user.centerId,
    teacherId: user.teacherId,
    parentId: user.parentId,
    createdAt: user.createdAt
  };
};

const register = async (req, res, next) => {
  try {
    const { role, email, phone, password, centerId } = req.body;
    const orFilters = [];
    if (email) orFilters.push({ email });
    if (phone) orFilters.push({ phone });

    const existing = await User.findOne(orFilters.length ? { $or: orFilters } : {});
    if (existing) {
      return errorResponse(res, 409, "USER_EXISTS", "User already exists");
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ role, email, phone, passwordHash, centerId });

    const token = signToken(user);
    res.status(201).json({ token, user: toUserResponse(user) });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    console.log("LOGIN HIT", {
      email: req.body?.email,
      phone: req.body?.phone
    });
    const { email, phone, password } = req.body;
    if ((!email && !phone) || !password) {
      return errorResponse(res, 400, "MISSING_CREDENTIALS", "Missing credentials");
    }

    const orFilters = [];
    if (email) orFilters.push({ email });
    if (phone) orFilters.push({ phone });
    const user = await User.findOne(orFilters.length ? { $or: orFilters } : {});

    if (!user) {
      return errorResponse(res, 401, "AUTH_INVALID", "Invalid credentials");
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return errorResponse(res, 401, "AUTH_INVALID", "Invalid credentials");
    }

    if (user.role === "parent") {
      if (!user.phone) {
        return errorResponse(res, 400, "PARENT_PHONE_REQUIRED", "Parent phone is required");
      }

      let parent = await Parent.findOne({ phone: user.phone, centerId: user.centerId });
      if (!parent) {
        parent = await Parent.create({
          phone: user.phone,
          centerId: user.centerId,
          students: []
        });
      }
      if (!parent.isActive) {
        return errorResponse(res, 409, "ENTITY_ARCHIVED", "Parent is archived");
      }

      const students = await Student.find({
        centerId: user.centerId,
        parentPhone: user.phone,
        isActive: true
      })
        .select("_id")
        .lean();

      const studentIds = students.map((student) => student._id);
      if (studentIds.length > 0) {
        await Parent.updateOne(
          { _id: parent._id },
          { $addToSet: { students: { $each: studentIds } } }
        );
        await Student.updateMany(
          { _id: { $in: studentIds }, centerId: user.centerId },
          { parentId: parent._id }
        );
      }

      if (!user.parentId || String(user.parentId) !== String(parent._id)) {
        user.parentId = parent._id;
        await user.save();
      }
    }

    const token = signToken(user);
    res.json({ token, user: toUserResponse(user) });
  } catch (err) {
    console.error("LOGIN ERROR", err);
    next(err);
  }
};

module.exports = { register, login };
