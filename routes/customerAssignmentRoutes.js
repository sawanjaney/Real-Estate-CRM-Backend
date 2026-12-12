
const express = require("express");
const router = express.Router();

const {
  assignCustomer,
  getAllAssignments,
  getEmployeeAssignments
} = require("../controllers/customerAssignmentController");

// Assign customer
router.post("/", assignCustomer);

// View all assignments
router.get("/", getAllAssignments);

// View assignments for an employee
router.get("/employee/:employeeId", getEmployeeAssignments);

module.exports = router;
