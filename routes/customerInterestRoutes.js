const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  updateCustomerInterest,
  getCustomerInterests,
  getInterestByCustomer
} = require("../controllers/customerInterestController");

// Add or update customer interest
router.post("/", protect, updateCustomerInterest);

// View all customer interest records
router.get("/", protect, getCustomerInterests);

// View interest status of one customer
router.get("/:customerId", protect, getInterestByCustomer);

module.exports = router;