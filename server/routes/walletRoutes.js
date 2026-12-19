const express = require("express");
const {
  getWallets,
  createWallet,
  updateWallet,
  deleteWallet,
} = require("../controllers/walletController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();


router.use(protect);

router.get("/", getWallets);
router.post("/", createWallet);
router.put("/:id", updateWallet);
router.delete("/:id", authorize("admin"), deleteWallet); 

module.exports = router;