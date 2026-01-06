const Notification = require("../models/Notification");
const Parent = require("../models/Parent");
const { errorResponse } = require("../middleware/error");

const parsePagination = (query) => {
  const page = Math.max(parseInt(query.page || "1", 10), 1);
  const limit = Math.min(Math.max(parseInt(query.limit || "50", 10), 1), 200);
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

const listNotifications = async (req, res, next) => {
  try {
    const requestedParentId = req.query.parentId;
    const parentId =
      req.user.role === "parent" ? req.user.parentId : requestedParentId;
    if (!parentId) {
      return errorResponse(res, 400, "MISSING_PARAMS", "parentId is required");
    }
    if (req.user.role === "parent" && String(parentId) !== String(req.user.parentId)) {
      return errorResponse(res, 403, "PERMISSION_DENIED", "Access denied");
    }
    const centerId = req.user.centerId;
    const parent = await Parent.findOne({ _id: parentId, centerId }).lean();
    if (!parent) {
      return errorResponse(res, 404, "PARENT_NOT_FOUND", "Parent not found");
    }
    if (!parent.isActive) {
      return errorResponse(res, 409, "ENTITY_ARCHIVED", "Parent is archived");
    }
    const { page, limit, skip } = parsePagination(req.query);
    const items = await Notification.find({ parentId, centerId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();
    res.json({ page, limit, items });
  } catch (err) {
    next(err);
  }
};

const markRead = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;
    const filter = { _id: req.params.id, centerId };
    if (req.user.role === "parent") {
      filter.parentId = req.user.parentId;
    }
    const notification = await Notification.findOneAndUpdate(
      filter,
      { read: true },
      { new: true }
    );
    if (!notification) {
      return errorResponse(res, 404, "NOTIFICATION_NOT_FOUND", "Notification not found");
    }
    res.json(notification);
  } catch (err) {
    next(err);
  }
};

const unreadCount = async (req, res, next) => {
  try {
    const requestedParentId = req.query.parentId;
    const parentId =
      req.user.role === "parent" ? req.user.parentId : requestedParentId;
    if (!parentId) {
      return errorResponse(res, 400, "MISSING_PARAMS", "parentId is required");
    }
    if (req.user.role === "parent" && String(parentId) !== String(req.user.parentId)) {
      return errorResponse(res, 403, "PERMISSION_DENIED", "Access denied");
    }
    const centerId = req.user.centerId;
    const parent = await Parent.findOne({ _id: parentId, centerId }).lean();
    if (!parent) {
      return errorResponse(res, 404, "PARENT_NOT_FOUND", "Parent not found");
    }
    if (!parent.isActive) {
      return errorResponse(res, 409, "ENTITY_ARCHIVED", "Parent is archived");
    }
    const count = await Notification.countDocuments({ parentId, centerId, read: false });
    res.json({ unreadCount: count });
  } catch (err) {
    next(err);
  }
};

module.exports = { listNotifications, markRead, unreadCount };
