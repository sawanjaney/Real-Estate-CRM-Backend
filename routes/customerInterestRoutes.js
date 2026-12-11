
const express = require("express");
const router = express.Router();

const {
  updateCustomerInterest,
  getCustomerInterests,
  getInterestByCustomer
} = require("../controllers/customerInterestController");

// Add or update interest status
router.post("/", updateCustomerInterest);

// View all interest records
router.get("/", getCustomerInterests);

// View interest records for one customer
router.get("/customer/:customerId", getInterestByCustomer);

module.exports = router;
