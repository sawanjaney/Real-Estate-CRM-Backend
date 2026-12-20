const CustomerAssignment = require("../models/CustomerAssignment");
const Customer = require("../models/Customer");
const maskPhone = require("../utils/phoneMask");

// Mask phone numbers before sending customer data
const formatCustomer = (customer) => {
  const data = customer.toObject();

  data.phone = maskPhone(data.phone);

  if (data.alternatePhone) {
    data.alternatePhone = maskPhone(data.alternatePhone);
  }

  return data;
};

// Add a new customer
const addCustomer = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      alternatePhone,
      address,
      propertyType,
      budget,
    } = req.body;

    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        message: "Customer name and phone are required",
      });
    }

    const customer = await Customer.create({
      name,
      email,
      phone,
      alternatePhone,
      address,
      propertyType,
      budget,
      createdBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Customer added successfully",
      customer: formatCustomer(customer),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all customers
const getAllCustomers = async (req, res) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: customers.length,
      customers: customers.map(formatCustomer),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get customer by ID
const getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    res.status(200).json({
      success: true,
      customer: formatCustomer(customer),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update customer

const updateCustomer = async (req, res) => {
  try {
    const { status } = req.body;

    // Inside Sales can update only customer status
    if (req.user.role === "Inside Sales") {
      if (!["New", "Interested", "Not Interested"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid customer status",
        });
      }

      const assignment = await CustomerAssignment.findOne({
        customer: req.params.id,
        employee: req.user.id,
        assignmentType: "inside_sales",
      });

      if (!assignment) {
        return res.status(403).json({
          success: false,
          message: "You are not assigned to this customer",
        });
      }

      const customer = await Customer.findByIdAndUpdate(
        req.params.id,
        { status },
        { new: true, runValidators: true },
      );

      if (!customer) {
        return res.status(404).json({
          success: false,
          message: "Customer not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Customer status updated successfully",
        customer: formatCustomer(customer),
      });
    }

    // Existing update behavior for other authenticated roles
    const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Customer updated successfully",
      customer: formatCustomer(customer),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete customer
const deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Customer deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Search customers
const searchCustomers = async (req, res) => {
  try {
    const { search } = req.query;

    if (!search) {
      return res.status(400).json({
        success: false,
        message: "Please enter a search value",
      });
    }

    const customers = await Customer.find({
      $or: [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ],
    });

    res.status(200).json({
      success: true,
      total: customers.length,
      customers: customers.map(formatCustomer),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addCustomer,
  getAllCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
  searchCustomers,
};
