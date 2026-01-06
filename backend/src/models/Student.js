const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    fatherName: { type: String, required: true },
    age: { type: Number, required: true },
    studentPhone: { type: String, trim: true },
    parentPhone: { type: String, required: true, trim: true },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: "Parent" },
    groupId: { type: mongoose.Schema.Types.ObjectId, ref: "Group" },
    centerId: { type: mongoose.Schema.Types.ObjectId, ref: "Center", required: true },
    isActive: { type: Boolean, default: true },
    archivedAt: { type: Date }
  },
  { timestamps: true }
);

studentSchema.index({ centerId: 1, isActive: 1 });
studentSchema.index({ centerId: 1, parentPhone: 1 });

module.exports = mongoose.model("Student", studentSchema);
