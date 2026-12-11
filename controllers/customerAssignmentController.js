
const CustomerAssignment = require("../models/CustomerAssignment");
const Customer = require("../models/Customer");
const CustomerInterest = require("../models/CustomerInterest");

// Assign customer to an employee
const assignCustomer = async (req, res) => {
  try {
    const {
      customerId,
      employeeId,
      assignedBy,
      assignmentType
    } = req.body;

    if (!customerId || !employeeId || !assignedBy || !assignmentType) {
      return res.status(400).json({
        success: false,
        message: "All assignment fields are required"
      });
    }

    if (!["inside_sales", "outside_sales"].includes(assignmentType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid assignment type"
      });
    }

    const customer = await Customer.findById(customerId);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    // Outside sales assignment is allowed only for interested customers
    if (assignmentType === "outside_sales") {
      const interest = await CustomerInterest.findOne({
        customer: customerId,
        interestStatus: "Interested"
      });

      if (!interest) {
        return res.status(400).json({
          success: false,
          message: "Only interested customers can be assigned to outside sales"
        });
      }
    }

    const assignment = await CustomerAssignment.create({
      customer: customerId,
      employee: employeeId,
      assignedBy,
      assignmentType
    });

    res.status(201).json({
      success: true,
      message: "Customer assigned successfully",
      assignment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// View all assignments
const getAllAssignments = async (req, res) => {
  try {
    const assignments = await CustomerAssignment.find()
      .populate("customer")
      .populate("employee")
      .populate("assignedBy")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: assignments.length,
      assignments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// View assignments of a particular employee
const getEmployeeAssignments = async (req, res) => {
  try {
    const assignments = await CustomerAssignment.find({
      employee: req.params.employeeId
    })
      .populate("customer")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: assignments.length,
      assignments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  assignCustomer,
  getAllAssignments,
  getEmployeeAssignments
};
