
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  assignCustomer,
  getAllAssignments,
  getEmployeeAssignments
} = require("../controllers/customerAssignmentController");

// Assign customer
router.post("/", protect, assignCustomer);

// View all assignments
router.get("/", protect, getAllAssignments);

// View assignments for an employee
router.get("/employee/:employeeId", protect, getEmployeeAssignments);

module.exports = router;
