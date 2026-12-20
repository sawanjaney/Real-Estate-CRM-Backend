const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
    getAllEmployees,
    getEmployeeById,
    updateEmployee,
    deleteEmployee
} = require("../controllers/employeeController");

// Admin Only - Get All Employees
router.get("/", protect, authorizeRoles("Admin"), getAllEmployees);

// Admin and Executive - Get All Employees
router.get(
    "/executive",
    protect,
    authorizeRoles("Admin", "Executive"),
    getAllEmployees
);

// Admin Only - Get Single Employee
router.get("/:id", protect, authorizeRoles("Admin"), getEmployeeById);

// Admin Only - Update Employee
router.put("/:id", protect, authorizeRoles("Admin"), updateEmployee);

// Admin Only - Delete Employee
router.delete("/:id", protect, authorizeRoles("Admin"), deleteEmployee);

module.exports = router;