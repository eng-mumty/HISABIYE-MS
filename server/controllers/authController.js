const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");


exports.login = async (req, res) => {
  try {
    const username = String(req.body.username || "").trim();
    const password = String(req.body.password || "");

    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required." });
    }

   
    const user = await User.findOne({ username });
    if (!user) return res.status(401).json({ message: "Invalid username or password." });

    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid username or password." });

    
    const role = user.role || "staff";
    const token = jwt.sign({ id: user._id, role }, process.env.JWT_SECRET, { expiresIn: "1d" });

    res.status(200).json({
      token,
      user: { _id: user._id, name: user.name, username: user.username, role },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error while logging in." });
  }
};