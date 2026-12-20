const CustomerAssignment = require("../models/CustomerAssignment");
const Customer = require("../models/Customer");
const CustomerInterest = require("../models/CustomerInterest");
const User = require("../models/User");
const maskPhone = require("../utils/phoneMask");

// Mask customer phone numbers in assignment responses
const formatAssignment = (assignment) => {
  const data = assignment.toObject();

  if (data.customer) {
    data.customer.phone = maskPhone(data.customer.phone);

    if (data.customer.alternatePhone) {
      data.customer.alternatePhone = maskPhone(data.customer.alternatePhone);
    }
  }

  return data;
};

// Assign customer to an employee
const assignCustomer = async (req, res) => {
  try {
    const { customerId, employeeId, assignmentType } = req.body;

    if (!customerId || !employeeId || !assignmentType) {
      return res.status(400).json({
        success: false,
        message: "Customer ID, employee ID and assignment type are required",
      });
    }

    if (!["inside_sales", "outside_sales"].includes(assignmentType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid assignment type",
      });
    }

    const customer = await Customer.findById(customerId);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    const employee = await User.findById(employeeId);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    const requiredRole =
      assignmentType === "inside_sales" ? "Inside Sales" : "Outside Sales";

    if (employee.role !== requiredRole) {
      return res.status(400).json({
        success: false,
        message: `Employee must have ${requiredRole} role`,
      });
    }

    if (assignmentType === "outside_sales") {
      const interest = await CustomerInterest.findOne({
        customer: customerId,
        interestStatus: "Interested",
      });

      if (customer.status !== "Interested" && !interest) {
        return res.status(400).json({
          success: false,
          message: "Only interested customers can be assigned to outside sales",
        });
      }
    }

    const assignment = await CustomerAssignment.create({
      customer: customerId,
      employee: employeeId,
      assignedBy: req.user.id,
      assignmentType,
    });

    res.status(201).json({
      success: true,
      message: "Customer assigned successfully",
      assignment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// View all assignments
const getAllAssignments = async (req, res) => {
  try {
    const assignments = await CustomerAssignment.find()
      .populate("customer")
      .populate("employee", "-password")
      .populate("assignedBy", "-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: assignments.length,
      assignments: assignments.map(formatAssignment),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// View assignments of a particular employee
const getEmployeeAssignments = async (req, res) => {
  try {
    const assignments = await CustomerAssignment.find({
      employee: req.params.employeeId,
    })
      .populate("customer")
      .populate("employee", "-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: assignments.length,
      assignments: assignments.map(formatAssignment),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const unassignCustomer = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    const assignment = await CustomerAssignment.findByIdAndDelete(assignmentId);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Customer unassigned successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  assignCustomer,
  getAllAssignments,
  getEmployeeAssignments,
  unassignCustomer,
};
