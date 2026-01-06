const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    groupId: { type: mongoose.Schema.Types.ObjectId, ref: "Group", required: true },
    date: { type: Date, required: true },
    status: { type: String, enum: ["present", "absent"], required: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher", required: true },
    centerId: { type: mongoose.Schema.Types.ObjectId, ref: "Center", required: true }
  },
  { timestamps: true }
);

attendanceSchema.index({ centerId: 1, studentId: 1, groupId: 1, date: 1 }, { unique: true });
attendanceSchema.index({ centerId: 1, groupId: 1, date: -1 });
attendanceSchema.index({ centerId: 1, studentId: 1, date: -1 });

module.exports = mongoose.model("Attendance", attendanceSchema);
