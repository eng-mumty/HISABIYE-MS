const mongoose = require("mongoose");
const Payment = require("../models/Payment");
const Wallet = require("../models/Wallet");
const Customer = require("../models/Customer");

const POPULATE = [
  { path: "wallet", select: "name type" },
  { path: "customer", select: "name phoneNumber" },
  { path: "by", select: "name username" },
];


const asText = (value) =>
  typeof value === "string" || typeof value === "number" ? String(value).trim() : "";


const validatePayment = async (body) => {
  const errors = {};
  const customer = asText(body.customer);
  const wallet = asText(body.wallet);
  const amount = asText(body.amount);
  const note = asText(body.note);

  if (!customer || !mongoose.isValidObjectId(customer)) {
    errors.customer = "Customer is required.";
  } else if (!(await Customer.exists({ _id: customer }))) {
    errors.customer = "Customer not found.";
  }

  if (!wallet || !mongoose.isValidObjectId(wallet)) {
    errors.wallet = "Wallet is required.";
  } else if (!(await Wallet.exists({ _id: wallet }))) {
    errors.wallet = "Wallet not found.";
  }

  if (!amount) {
    errors.amount = "Amount is required.";
  } else if (!Number.isFinite(Number(amount)) || Math.round(Number(amount) * 100) <= 0) {
    errors.amount = "Amount must be a number greater than zero.";
  } else if (Number(amount) > 1000000000) {
    errors.amount = "Amount is too large.";
  }

  if (note.length > 200) errors.note = "Note must be 200 characters or less.";

  return errors;
};


const buildData = (body) => ({
  customer: asText(body.customer),
  wallet: asText(body.wallet),
  amount: Math.round(Number(asText(body.amount)) * 100) / 100,
  note: asText(body.note),
});


exports.getPayments = async (req, res) => {
  try {
    const payments = await Payment.find().populate(POPULATE).sort({ _id: -1 });
    res.status(200).json(payments);
  } catch (error) {
    res.status(500).json({ message: "Server error while fetching payments." });
  }
};


exports.createPayment = async (req, res) => {
  try {
    const errors = await validatePayment(req.body);
    if (Object.keys(errors).length > 0) return res.status(400).json({ errors });

    const payment = await Payment.create({
      ...buildData(req.body),
      by: req.user.id, // the logged-in user who created it
    });
    await payment.populate(POPULATE);

    res.status(201).json(payment);
  } catch (error) {
    res.status(500).json({ message: "Server error while creating payment." });
  }
};


exports.updatePayment = async (req, res) => {
  try {
    const errors = await validatePayment(req.body);
    if (Object.keys(errors).length > 0) return res.status(400).json({ errors });

    const payment = await Payment.findById(req.params.id);
    if (!payment) return res.status(404).json({ message: "Payment not found." });


    const data = buildData(req.body);
    payment.customer = data.customer;
    payment.wallet = data.wallet;
    payment.amount = data.amount;
    payment.note = data.note;

    await payment.save();
    await payment.populate(POPULATE);
    res.status(200).json(payment);
  } catch (error) {
    if (error.name === "CastError") return res.status(400).json({ message: "Invalid payment ID." });
    res.status(500).json({ message: "Server error while updating payment." });
  }
};


exports.deletePayment = async (req, res) => {
  try {
    const payment = await Payment.findByIdAndDelete(req.params.id);
    if (!payment) return res.status(404).json({ message: "Payment not found." });
    res.status(200).json({ message: "Payment deleted successfully." });
  } catch (error) {
    if (error.name === "CastError") return res.status(400).json({ message: "Invalid payment ID." });
    res.status(500).json({ message: "Server error while deleting payment." });
  }
};