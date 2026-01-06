const mongoose = require("mongoose");
const Attendance = require("../models/Attendance");
const HomeworkReport = require("../models/HomeworkReport");
const Group = require("../models/Group");
const Student = require("../models/Student");
const Teacher = require("../models/Teacher");
const Parent = require("../models/Parent");
const { errorResponse } = require("../middleware/error");
const BillingSnapshot = require("../models/BillingSnapshot");

const overview = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;
    const [attendanceCount, homeworkCount] = await Promise.all([
      Attendance.countDocuments({ centerId }),
      HomeworkReport.countDocuments({ centerId })
    ]);

    res.json({
      attendanceCount,
      homeworkCount
    });
  } catch (err) {
    next(err);
  }
};

const adminSummary = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;
    const [activeStudents, activeGroups, activeTeachers] = await Promise.all([
      Student.countDocuments({ centerId, isActive: true }),
      Group.countDocuments({ centerId, isActive: true }),
      Teacher.countDocuments({ centerId, isActive: true })
    ]);

    res.json({
      activeStudents,
      activeGroups,
      activeTeachers
    });
  } catch (err) {
    next(err);
  }
};

const attendanceByGroup = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;
    const centerObjectId = new mongoose.Types.ObjectId(centerId);
    const groupIds = await Group.find({ centerId, isActive: true }).distinct("_id");
    const rows = await Attendance.aggregate([
      { $match: { centerId: centerObjectId, groupId: { $in: groupIds } } },
      {
        $group: {
          _id: "$groupId",
          total: { $sum: 1 },
          present: { $sum: { $cond: [{ $eq: ["$status", "present"] }, 1, 0] } }
        }
      }
    ]);

    const results = rows.map((row) => ({
      groupId: row._id,
      attendanceRate: row.total ? Math.round((row.present / row.total) * 100) : 0
    }));

    res.json(results);
  } catch (err) {
    next(err);
  }
};

const homeworkByGroup = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;
    const centerObjectId = new mongoose.Types.ObjectId(centerId);
    const groupIds = await Group.find({ centerId, isActive: true }).distinct("_id");
    const rows = await HomeworkReport.aggregate([
      { $match: { centerId: centerObjectId, groupId: { $in: groupIds } } },
      {
        $group: {
          _id: "$groupId",
          total: { $sum: 1 },
          completed: { $sum: { $cond: ["$completed", 1, 0] } }
        }
      }
    ]);

    const results = rows.map((row) => ({
      groupId: row._id,
      completionRate: row.total ? Math.round((row.completed / row.total) * 100) : 0
    }));

    res.json(results);
  } catch (err) {
    next(err);
  }
};

const billingSummary = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;
    const fee = Number(process.env.MONTHLY_FEE_PER_STUDENT || 15000);
    const activeStudents = await Student.countDocuments({ centerId, isActive: true });
    res.json({
      activeStudents,
      monthlyFeePerStudent: fee,
      estimatedMonthlyBilling: activeStudents * fee
    });
  } catch (err) {
    next(err);
  }
};

const billingSnapshot = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;
    const year = parseInt(req.params.year, 10);
    const month = parseInt(req.params.month, 10);
    if (Number.isNaN(year) || Number.isNaN(month) || month < 1 || month > 12) {
      return errorResponse(res, 400, "INVALID_BILLING_MONTH", "Invalid billing month");
    }
    const fee = Number(process.env.MONTHLY_FEE_PER_STUDENT || 15000);
    const activeStudents = await Student.countDocuments({ centerId, isActive: true });
    const amountDue = activeStudents * fee;

    const snapshot = await BillingSnapshot.findOneAndUpdate(
      { centerId, year, month },
      {
        centerId,
        year,
        month,
        activeStudents,
        monthlyFeePerStudent: fee,
        amountDue
      },
      { new: true, upsert: true }
    );

    res.json(snapshot);
  } catch (err) {
    next(err);
  }
};

const studentPerformance = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;
    const centerObjectId = new mongoose.Types.ObjectId(centerId);
    const student = await Student.findOne({
      _id: req.params.id,
      centerId,
      isActive: true
    }).lean();
    if (!student) {
      return errorResponse(res, 404, "STUDENT_NOT_FOUND", "Student not found");
    }

    if (req.user.role === "teacher") {
      const group = await Group.findOne({
        _id: student.groupId,
        centerId,
        teacherId: req.user.teacherId,
        isActive: true
      }).lean();
      if (!group) {
        return errorResponse(res, 403, "PERMISSION_DENIED", "Access denied");
      }
    }
    if (req.user.role === "parent") {
      if (!req.user.parentId || String(student.parentId) !== String(req.user.parentId)) {
        return errorResponse(res, 403, "PERMISSION_DENIED", "Access denied");
      }
      const parent = await Parent.findOne({
        _id: req.user.parentId,
        centerId,
        isActive: true
      }).lean();
      if (!parent) {
        return errorResponse(res, 409, "ENTITY_ARCHIVED", "Parent is archived");
      }
    }

    const [attendanceRows, homeworkRows] = await Promise.all([
      Attendance.aggregate([
        { $match: { centerId: centerObjectId, studentId: student._id } },
        {
          $group: {
            _id: "$studentId",
            total: { $sum: 1 },
            present: { $sum: { $cond: [{ $eq: ["$status", "present"] }, 1, 0] } }
          }
        }
      ]),
      HomeworkReport.aggregate([
        { $match: { centerId: centerObjectId, studentId: student._id } },
        {
          $group: {
            _id: "$studentId",
            total: { $sum: 1 },
            completed: { $sum: { $cond: ["$completed", 1, 0] } },
            avgRating: { $avg: "$rating" }
          }
        }
      ])
    ]);

    const attendance = attendanceRows[0] || { total: 0, present: 0 };
    const homework = homeworkRows[0] || { total: 0, completed: 0, avgRating: 0 };

    const now = new Date();
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setUTCDate(now.getUTCDate() - 7);
    const fourteenDaysAgo = new Date(now);
    fourteenDaysAgo.setUTCDate(now.getUTCDate() - 14);

    const [recentRatings, previousRatings] = await Promise.all([
      HomeworkReport.aggregate([
        {
          $match: {
            centerId: centerObjectId,
            studentId: student._id,
            date: { $gte: sevenDaysAgo, $lte: now }
          }
        },
        { $group: { _id: null, avgRating: { $avg: "$rating" } } }
      ]),
      HomeworkReport.aggregate([
        {
          $match: {
            centerId: centerObjectId,
            studentId: student._id,
            date: { $gte: fourteenDaysAgo, $lt: sevenDaysAgo }
          }
        },
        { $group: { _id: null, avgRating: { $avg: "$rating" } } }
      ])
    ]);

    const recent = recentRatings[0]?.avgRating || 0;
    const previous = previousRatings[0]?.avgRating || 0;
    let trend = "stable";
    if (recent - previous > 0.1) trend = "up";
    if (previous - recent > 0.1) trend = "down";

    res.json({
      studentId: student._id,
      attendanceRate: attendance.total
        ? Math.round((attendance.present / attendance.total) * 100)
        : 0,
      homeworkCompletionRate: homework.total
        ? Math.round((homework.completed / homework.total) * 100)
        : 0,
      averageRating: homework.avgRating ? Number(homework.avgRating.toFixed(2)) : 0,
      trend
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  overview,
  adminSummary,
  attendanceByGroup,
  homeworkByGroup,
  billingSummary,
  billingSnapshot,
  studentPerformance
};
