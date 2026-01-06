const Notification = require("../models/Notification");

const categoryMap = {
  attendance_absent: "attendance",
  homework_not_done: "homework",
  low_rating: "performance",
  performance_drop: "performance"
};

const createNotification = async ({ parentId, studentId, type, message, centerId }) => {
  if (!parentId || !studentId || !centerId) return null;
  const category = categoryMap[type] || "performance";
  return Notification.create({ parentId, studentId, type, category, message, centerId });
};

module.exports = { createNotification };
