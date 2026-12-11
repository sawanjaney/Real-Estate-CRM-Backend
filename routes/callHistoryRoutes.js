
const express = require("express");
const router = express.Router();

const {
  addCallHistory,
  getAllCallHistory,
  getCustomerCallHistory
} = require("../controllers/callHistoryController");

// Add a call record
router.post("/", addCallHistory);

// View all call records
router.get("/", getAllCallHistory);

// View call records for one customer
router.get("/customer/:customerId", getCustomerCallHistory);

module.exports = router;
