const Customer = require("../models/Customer");
const Payment = require("../models/Payment"); 


const validateCustomer = (body) => {
  const errors = {};
  const { name, phoneNumber, address } = body;

  if (!name || !String(name).trim()) errors.name = "Name is required.";

   if (!phoneNumber || !String(phoneNumber).trim()) {
    errors.phoneNumber = "Phone number is required.";
  } else if (!/^\+252[0-9]{7,9}$/.test(String(phoneNumber).trim())) {
    errors.phoneNumber = "Phone number must start with +252 followed by 7 to 9 digits.";
  }

  if (!address || !String(address).trim()) errors.address = "Address is required.";

  return errors;
};


exports.getCustomers = async (req, res) => {
  try {
    const customers = await Customer.find().sort({ _id: -1 });
    res.status(200).json(customers);
  } catch (error) {
    res.status(500).json({ message: "Server error while fetching customers." });
  }
};


exports.createCustomer = async (req, res) => {
  try {
    const errors = validateCustomer(req.body);
    if (Object.keys(errors).length > 0) return res.status(400).json({ errors });

    const customer = await Customer.create({
      name: String(req.body.name).trim(),
      phoneNumber: String(req.body.phoneNumber).trim(),
      address: String(req.body.address).trim(),
    });

    res.status(201).json(customer);
  } catch (error) {
    res.status(500).json({ message: "Server error while creating customer." });
  }
};


exports.updateCustomer = async (req, res) => {
  try {
    const errors = validateCustomer(req.body);
    if (Object.keys(errors).length > 0) return res.status(400).json({ errors });

    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ message: "Customer not found." });

    customer.name = String(req.body.name).trim();
    customer.phoneNumber = String(req.body.phoneNumber).trim();
    customer.address = String(req.body.address).trim();

    await customer.save();
    res.status(200).json(customer);
  } catch (error) {
    if (error.name === "CastError") return res.status(400).json({ message: "Invalid customer ID." });
    res.status(500).json({ message: "Server error while updating customer." });
  }
};

// DELETE /api/customers/:id
exports.deleteCustomer = async (req, res) => {
  try {
  
    const hasPayments = await Payment.exists({ customer: req.params.id });
    if (hasPayments) {
      return res.status(409).json({ message: "This customer has payments and cannot be deleted." });
    }

    const customer = await Customer.findByIdAndDelete(req.params.id);
    if (!customer) return res.status(404).json({ message: "Customer not found." });
    res.status(200).json({ message: "Customer deleted successfully." });
  } catch (error) {
    if (error.name === "CastError") return res.status(400).json({ message: "Invalid customer ID." });
    res.status(500).json({ message: "Server error while deleting customer." });
  }
};