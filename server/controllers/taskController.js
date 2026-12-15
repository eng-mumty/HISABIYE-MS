
const Task = require("../models/Task");
const Customer = require("../models/Customer");

// Validate task data
const validateTask = (body) => {
  const errors = {};

  if (!body.title || !String(body.title).trim()) {
    errors.title = "Title is required.";
  }

  if (!body.customer) {
    errors.customer = "Customer is required.";
  }

  if (
    body.price === undefined ||
    body.price === "" ||
    !Number.isFinite(Number(body.price)) ||
    Number(body.price) < 0
  ) {
    errors.price = "Price must be zero or a positive number.";
  }

  if (body.items !== undefined && !Array.isArray(body.items)) {
    errors.items = "Items must be a list.";
  }

  return errors;
};

// GET ALL TASKS
exports.getTasks = async (req, res) => {
  try {
    const tasks = await Task.find()
      .populate("customer", "name phoneNumber")
      .populate("starts.user", "name")
      .populate("ends.user", "name")
      .sort({ createdAt: -1 });

    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({
      message: "Server error while fetching tasks.",
    });
  }
};

// CREATE TASK
exports.createTask = async (req, res) => {
  try {
    const errors = validateTask(req.body);

    if (Object.keys(errors).length) {
      return res.status(400).json({ errors });
    }

    const customer = await Customer.findById(req.body.customer);

    if (!customer) {
      return res.status(400).json({
        errors: {
          customer: "Selected customer does not exist.",
        },
      });
    }

    const task = await Task.create({
      title: String(req.body.title).trim(),

      customer: customer._id,

      starts: {
        user: req.user.id,
        date: new Date(),
      },

      ends: {
        user: null,
        date: null,
      },

      items: (req.body.items || [])
        .map((item) => String(item).trim())
        .filter(Boolean),

      price: Number(req.body.price),
    });

    const result = await Task.findById(task._id)
      .populate("customer", "name phoneNumber")
      .populate("starts.user", "name")
      .populate("ends.user", "name");

    res.status(201).json(result);

  } catch (error) {
    res.status(500).json({
      message: "Server error while creating task.",
    });
  }
};

// UPDATE TASK
exports.updateTask = async (req, res) => {
  try {
    const errors = validateTask(req.body);

    if (Object.keys(errors).length) {
      return res.status(400).json({ errors });
    }

    const customer = await Customer.findById(req.body.customer);

    if (!customer) {
      return res.status(400).json({
        errors: {
          customer: "Selected customer does not exist.",
        },
      });
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found.",
      });
    }

    task.title = String(req.body.title).trim();
    task.customer = customer._id;

    task.items = (req.body.items || [])
      .map((item) => String(item).trim())
      .filter(Boolean);

    task.price = Number(req.body.price);

    await task.save();

    const result = await Task.findById(task._id)
      .populate("customer", "name phoneNumber")
      .populate("starts.user", "name")
      .populate("ends.user", "name");

    res.status(200).json(result);

  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid task ID.",
      });
    }

    res.status(500).json({
      message: "Server error while updating task.",
    });
  }
};

// FINISH TASK
exports.finishTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found.",
      });
    }

    if (task.ends.date) {
      return res.status(400).json({
        message: "This task is already finished.",
      });
    }

    task.ends.user = req.user.id;
    task.ends.date = new Date();

    await task.save();

    const result = await Task.findById(task._id)
      .populate("customer", "name phoneNumber")
      .populate("starts.user", "name")
      .populate("ends.user", "name");

    res.status(200).json(result);

  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid task ID.",
      });
    }

    res.status(500).json({
      message: "Server error while finishing task.",
    });
  }
};

// DELETE TASK
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found.",
      });
    }

    res.status(200).json({
      message: "Task deleted successfully.",
    });

  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid task ID.",
      });
    }

    res.status(500).json({
      message: "Server error while deleting task.",
    });
  }
};
