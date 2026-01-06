const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ["admin", "teacher", "parent"],
      required: true
    },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    passwordHash: { type: String, required: true },
    centerId: { type: mongoose.Schema.Types.ObjectId, ref: "Center", required: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: "Parent" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
