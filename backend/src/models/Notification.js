const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: "Parent", required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    type: { type: String, required: true },
    category: {
      type: String,
      enum: ["attendance", "homework", "performance"],
      required: true
    },
    message: { type: String, required: true },
    read: { type: Boolean, default: false },
    centerId: { type: mongoose.Schema.Types.ObjectId, ref: "Center", required: true }
  },
  { timestamps: true }
);

notificationSchema.index({ centerId: 1, parentId: 1, read: 1 });

module.exports = mongoose.model("Notification", notificationSchema);
