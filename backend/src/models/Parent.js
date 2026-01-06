const mongoose = require("mongoose");

const parentSchema = new mongoose.Schema(
  {
    phone: { type: String, required: true, trim: true },
    students: [{ type: mongoose.Schema.Types.ObjectId, ref: "Student" }],
    centerId: { type: mongoose.Schema.Types.ObjectId, ref: "Center", required: true },
    isActive: { type: Boolean, default: true },
    archivedAt: { type: Date }
  },
  { timestamps: true }
);

parentSchema.index({ phone: 1, centerId: 1 }, { unique: true });

module.exports = mongoose.model("Parent", parentSchema);
