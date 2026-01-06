const mongoose = require("mongoose");

const centerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    active: { type: Boolean, default: true },
    trialEndsAt: { type: Date }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Center", centerSchema);
