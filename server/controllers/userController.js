const bcrypt = require("bcryptjs");
const User = require("../models/User");

const ROLES = ["admin", "staff"];

// Checks the data and returns an object of error messages (empty = valid)
const validateUser = (body, passwordRequired) => {
  const errors = {};
  const { name, age, username, password, role } = body;

  if (!name || !String(name).trim()) errors.name = "Name is required.";

  if (age === undefined || age === null || String(age).trim() === "") {
    errors.age = "Age is required.";
  } else if (!Number.isFinite(Number(age)) || Number(age) <= 0) {
    errors.age = "Age must be a valid number greater than zero.";
  }

  if (!username || !String(username).trim()) errors.username = "Username is required.";

  if (passwordRequired && (!password || !String(password).trim())) {
    errors.password = "Password is required.";
  }

  if (role && !ROLES.includes(role)) errors.role = "Role must be admin or staff.";

  return errors;
};

// Never send the password hash back to the frontend
const safeUser = (user) => {
  const obj = user.toObject();
  delete obj.password;
  return obj;
};

// GET /api/users
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ _id: -1 });
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Server error while fetching users." });
  }
};

// POST /api/users
exports.createUser = async (req, res) => {
  try {
    const errors = validateUser(req.body, true);
    if (Object.keys(errors).length > 0) return res.status(400).json({ errors });

    const username = String(req.body.username).trim();
    const exists = await User.findOne({ username });
    if (exists) {
      return res.status(409).json({ errors: { username: "This username is already taken." } });
    }

    const hashedPassword = await bcrypt.hash(String(req.body.password), 10);
    const user = await User.create({
      name: String(req.body.name).trim(),
      age: Number(req.body.age),
      username,
      password: hashedPassword,
      role: req.body.role || "staff",
    });

    res.status(201).json(safeUser(user));
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ errors: { username: "This username is already taken." } });
    }
    res.status(500).json({ message: "Server error while creating user." });
  }
};

// PUT /api/users/:id
exports.updateUser = async (req, res) => {
  try {
    // On edit, a blank password means "keep the current password"
    const errors = validateUser(req.body, false);
    if (Object.keys(errors).length > 0) return res.status(400).json({ errors });

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found." });

    const username = String(req.body.username).trim();
    const duplicate = await User.findOne({ username, _id: { $ne: user._id } });
    if (duplicate) {
      return res.status(409).json({ errors: { username: "This username is already taken." } });
    }

    user.name = String(req.body.name).trim();
    user.age = Number(req.body.age);
    user.username = username;
    user.role = req.body.role || user.role || "staff";
    if (req.body.password && String(req.body.password).trim()) {
      user.password = await bcrypt.hash(String(req.body.password), 10);
    }

    await user.save();
    res.status(200).json(safeUser(user));
  } catch (error) {
    if (error.name === "CastError") return res.status(400).json({ message: "Invalid user ID." });
    if (error.code === 11000) {
      return res.status(409).json({ errors: { username: "This username is already taken." } });
    }
    res.status(500).json({ message: "Server error while updating user." });
  }
};

// DELETE /api/users/:id
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found." });
    res.status(200).json({ message: "User deleted successfully." });
  } catch (error) {
    if (error.name === "CastError") return res.status(400).json({ message: "Invalid user ID." });
    res.status(500).json({ message: "Server error while deleting user." });
  }
};