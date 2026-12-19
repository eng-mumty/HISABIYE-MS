const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true, min: 0.01 },
    wallet: { type: mongoose.Schema.Types.ObjectId, ref: "Wallet", required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true },
    note: { type: String, trim: true, default: "" },
    by: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, // who created it
  },
  { timestamps: true }
);

module.exports = mongoose.model("Payment", paymentSchema);