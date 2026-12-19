const mongoose = require("mongoose");

const walletSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    accountNo: { type: String, required: true, trim: true },
    type: { type: String, enum: ["Cash", "Mobile", "Bank"], required: true },
    by: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, // who created it
  },
  { timestamps: true }
);

module.exports = mongoose.model("Wallet", walletSchema);