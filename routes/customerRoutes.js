const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  addCustomer,
  getAllCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
  searchCustomers
} = require("../controllers/customerController");

// Add customer
router.post("/", protect, addCustomer);

// View all customers
router.get("/", protect, getAllCustomers);

// Search customers
router.get("/search", protect, searchCustomers);

// View one customer
router.get("/:id", protect, getCustomerById);

// Update customer
router.put("/:id", protect, updateCustomer);

// Delete customer
router.delete("/:id", protect, deleteCustomer);

module.exports = router;