const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    senderRole: { type: String, enum: ["teacher", "parent"], required: true },
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const chatSchema = new mongoose.Schema(
  {
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: "Parent", required: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher", required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    messages: [messageSchema],
    centerId: { type: mongoose.Schema.Types.ObjectId, ref: "Center", required: true }
  },
  { timestamps: true }
);

chatSchema.index(
  { centerId: 1, parentId: 1, teacherId: 1, studentId: 1 },
  { unique: true }
);

module.exports = mongoose.model("Chat", chatSchema);
