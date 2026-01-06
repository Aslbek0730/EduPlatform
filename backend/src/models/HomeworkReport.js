const mongoose = require("mongoose");

const homeworkReportSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    subjectId: { type: String },
    groupId: { type: mongoose.Schema.Types.ObjectId, ref: "Group", required: true },
    completed: { type: Boolean, required: true },
    rating: { type: Number, min: 1, max: 5 },
    comment: { type: String },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher", required: true },
    date: { type: Date, required: true },
    centerId: { type: mongoose.Schema.Types.ObjectId, ref: "Center", required: true }
  },
  { timestamps: true }
);

homeworkReportSchema.index(
  { centerId: 1, studentId: 1, groupId: 1, date: 1 },
  { unique: true }
);
homeworkReportSchema.index({ centerId: 1, groupId: 1, date: -1 });
homeworkReportSchema.index({ centerId: 1, studentId: 1, date: -1 });

module.exports = mongoose.model("HomeworkReport", homeworkReportSchema);
