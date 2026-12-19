const Wallet = require("../models/Wallet");
const Payment = require("../models/Payment");

const TYPES = ["Cash", "Mobile", "Bank"];
const POPULATE = { path: "by", select: "name username" };

// Turns a value into trimmed text ("" if it is not text or a number)
const asText = (value) =>
  typeof value === "string" || typeof value === "number" ? String(value).trim() : "";

// Checks the data and returns an object of error messages (empty = valid)
const validateWallet = (body) => {
  const errors = {};
  const name = asText(body.name);
  const accountNo = asText(body.accountNo);

  if (!name) errors.name = "Name is required.";
  else if (name.length > 100) errors.name = "Name must be 100 characters or less.";

  if (!accountNo) errors.accountNo = "Account No is required.";
  else if (accountNo.length > 30) errors.accountNo = "Account No must be 30 characters or less.";

  if (!TYPES.includes(body.type)) errors.type = "Type must be Cash, Mobile or Bank.";

  return errors;
};

// GET /api/wallets
exports.getWallets = async (req, res) => {
  try {
    const wallets = await Wallet.find().populate(POPULATE).sort({ _id: -1 });
    res.status(200).json(wallets);
  } catch (error) {
    res.status(500).json({ message: "Server error while fetching wallets." });
  }
};

// POST /api/wallets
exports.createWallet = async (req, res) => {
  try {
    const errors = validateWallet(req.body);
    if (Object.keys(errors).length > 0) return res.status(400).json({ errors });

    const wallet = await Wallet.create({
      name: asText(req.body.name),
      accountNo: asText(req.body.accountNo),
      type: req.body.type,
      by: req.user.id, // the logged-in user who created it
    });
    await wallet.populate(POPULATE);

    res.status(201).json(wallet);
  } catch (error) {
    res.status(500).json({ message: "Server error while creating wallet." });
  }
};

// PUT /api/wallets/:id
exports.updateWallet = async (req, res) => {
  try {
    const errors = validateWallet(req.body);
    if (Object.keys(errors).length > 0) return res.status(400).json({ errors });

    const wallet = await Wallet.findById(req.params.id);
    if (!wallet) return res.status(404).json({ message: "Wallet not found." });

    // "By" is never changed: it stays the user who created the wallet
    wallet.name = asText(req.body.name);
    wallet.accountNo = asText(req.body.accountNo);
    wallet.type = req.body.type;

    await wallet.save();
    await wallet.populate(POPULATE);
    res.status(200).json(wallet);
  } catch (error) {
    if (error.name === "CastError") return res.status(400).json({ message: "Invalid wallet ID." });
    res.status(500).json({ message: "Server error while updating wallet." });
  }
};

// DELETE /api/wallets/:id
exports.deleteWallet = async (req, res) => {
  try {
    // A wallet with payments cannot be deleted
    const hasPayments = await Payment.exists({ wallet: req.params.id });
    if (hasPayments) {
      return res.status(409).json({ message: "This wallet has payments and cannot be deleted." });
    }

    const wallet = await Wallet.findByIdAndDelete(req.params.id);
    if (!wallet) return res.status(404).json({ message: "Wallet not found." });
    res.status(200).json({ message: "Wallet deleted successfully." });
  } catch (error) {
    if (error.name === "CastError") return res.status(400).json({ message: "Invalid wallet ID." });
    res.status(500).json({ message: "Server error while deleting wallet." });
  }
};