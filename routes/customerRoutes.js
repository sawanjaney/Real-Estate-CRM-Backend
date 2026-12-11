
const express = require("express");
const router = express.Router();

const {
  addCustomer,
  getAllCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
  searchCustomers
} = require("../controllers/customerController");

// Add customer
router.post("/", addCustomer);

// Get all customers
router.get("/", getAllCustomers);

// Search customers
router.get("/search", searchCustomers);

// Get customer by ID
router.get("/:id", getCustomerById);

// Update customer
router.put("/:id", updateCustomer);

// Delete customer
router.delete("/:id", deleteCustomer);

module.exports = router;
