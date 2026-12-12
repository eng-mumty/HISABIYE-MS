require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

// Usage: node createAdmin.js USERNAME PASSWORD "Full Name"
const [username, password, name] = process.argv.slice(2);

if (!username || !password) {
  console.log('Usage: node createAdmin.js USERNAME PASSWORD "Full Name"');
  process.exit(1);
}

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const hashed = await bcrypt.hash(password, 10);
    const existing = await User.findOne({ username });

    if (existing) {
      existing.password = hashed;
      existing.role = "admin";
      if (name) existing.name = name;
      await existing.save();
      console.log(`User "${username}" is now an admin (password updated).`);
    } else {
      await User.create({ name: name || username, age: 18, username, password: hashed, role: "admin" });
      console.log(`Admin "${username}" created.`);
    }
  } catch (error) {
    console.error("Failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
})();