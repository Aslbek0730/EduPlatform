const mongoose = require("mongoose");

const billingSnapshotSchema = new mongoose.Schema(
  {
    centerId: { type: mongoose.Schema.Types.ObjectId, ref: "Center", required: true },
    year: { type: Number, required: true },
    month: { type: Number, required: true },
    activeStudents: { type: Number, required: true },
    monthlyFeePerStudent: { type: Number, required: true },
    amountDue: { type: Number, required: true }
  },
  { timestamps: true }
);

billingSnapshotSchema.index({ centerId: 1, year: 1, month: 1 }, { unique: true });

module.exports = mongoose.model("BillingSnapshot", billingSnapshotSchema);
