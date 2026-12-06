const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  age: { type: Number, required: true, min: 1 },
  username: { type: String, required: true, unique: true, trim: true },
  password: { type: String, required: true }, // stored as a bcrypt hash
  role: { type: String, enum: ["admin", "staff"], default: "staff" },
});

module.exports = mongoose.model("User", userSchema);