const mongoose = require("mongoose");

const groupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    subject: { type: String, required: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
    schedule: { type: String },
    students: [{ type: mongoose.Schema.Types.ObjectId, ref: "Student" }],
    centerId: { type: mongoose.Schema.Types.ObjectId, ref: "Center", required: true },
    isActive: { type: Boolean, default: true },
    archivedAt: { type: Date }
  },
  { timestamps: true }
);

groupSchema.index({ centerId: 1, isActive: 1 });

module.exports = mongoose.model("Group", groupSchema);
