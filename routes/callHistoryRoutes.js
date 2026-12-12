const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  addCallHistory,
  getAllCallHistory,
  getCustomerCallHistory
} = require("../controllers/callHistoryController");

// Add call history
router.post("/", protect, addCallHistory);

// View all call history
router.get("/", protect, getAllCallHistory);

// View call history for one customer
router.get("/customer/:customerId", protect, getCustomerCallHistory);

module.exports = router;