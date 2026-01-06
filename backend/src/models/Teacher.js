const mongoose = require("mongoose");

const teacherSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    subjects: [{ type: String }],
    groups: [{ type: mongoose.Schema.Types.ObjectId, ref: "Group" }],
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    centerId: { type: mongoose.Schema.Types.ObjectId, ref: "Center", required: true },
    active: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
    archivedAt: { type: Date }
  },
  { timestamps: true }
);

teacherSchema.index({ centerId: 1, isActive: 1 });

module.exports = mongoose.model("Teacher", teacherSchema);
