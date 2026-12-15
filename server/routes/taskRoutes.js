
const express = require("express");

const {
  getTasks,
  createTask,
  updateTask,
  finishTask,
  deleteTask,
} = require("../controllers/taskController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

const router = express.Router();

// All task routes require login
router.use(protect);


router.get("/", getTasks);


router.post("/", authorize("admin", "staff"), createTask);

router.put("/:id", authorize("admin", "staff"), updateTask);


router.patch("/:id/finish", authorize("admin", "staff"), finishTask);


router.delete("/:id", authorize("admin"), deleteTask);

module.exports = router;
