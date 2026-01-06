const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { errorResponse } = require("../middleware/error");

const listUsers = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;
    const users = await User.find({ centerId }).select("-passwordHash").lean();
    res.json(users);
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId).select("-passwordHash").lean();
    if (!user) {
      return errorResponse(res, 404, "USER_NOT_FOUND", "User not found");
    }
    res.json(user);
  } catch (err) {
    next(err);
  }
};

const updateMe = async (req, res, next) => {
  try {
    const { email, phone } = req.body;
    const centerId = req.user.centerId;
    const orFilters = [];
    if (email) orFilters.push({ email });
    if (phone) orFilters.push({ phone });

    if (orFilters.length) {
      const existing = await User.findOne({
        centerId,
        _id: { $ne: req.user.userId },
        $or: orFilters
      }).lean();
      if (existing) {
        return errorResponse(res, 409, "USER_EXISTS", "Email or phone already in use");
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { email, phone },
      { new: true }
    ).select("-passwordHash");

    if (!user) {
      return errorResponse(res, 404, "USER_NOT_FOUND", "User not found");
    }
    res.json(user);
  } catch (err) {
    next(err);
  }
};

const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.userId);
    if (!user) {
      return errorResponse(res, 404, "USER_NOT_FOUND", "User not found");
    }
    const ok = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!ok) {
      return errorResponse(res, 401, "AUTH_INVALID", "Invalid current password");
    }
    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

module.exports = { listUsers, getMe, updateMe, updatePassword };
