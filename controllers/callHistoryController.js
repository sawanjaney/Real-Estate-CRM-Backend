
const CallHistory = require("../models/CallHistory");
const Customer = require("../models/Customer");

// Add call history
const addCallHistory = async (req, res) => {
  try {
    const {
      customerId,
      employeeId,
      callStatus,
      duration,
      remarks
    } = req.body;

    // Validate required fields
    if (!customerId || !employeeId || !callStatus) {
      return res.status(400).json({
        success: false,
        message: "Customer ID, employee ID and call status are required"
      });
    }

    // Validate call status
    const validStatuses = [
      "Answered",
      "Not Answered",
      "Busy",
      "Call Back"
    ];

    if (!validStatuses.includes(callStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid call status"
      });
    }

    // Check whether customer exists
    const customer = await Customer.findById(customerId);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    // Validate call duration
    const callDuration = duration === undefined ? 0 : Number(duration);

    if (!Number.isFinite(callDuration) || callDuration < 0) {
      return res.status(400).json({
        success: false,
        message: "Call duration must be a valid non-negative number"
      });
    }

    // Save call history
    const call = await CallHistory.create({
      customer: customerId,
      employee: employeeId,
      callStatus,
      duration: callDuration,
      remarks
    });

    return res.status(201).json({
      success: true,
      message: "Call history saved successfully",
      call
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// View all call history
const getAllCallHistory = async (req, res) => {
  try {
    const calls = await CallHistory.find()
      .populate("customer")
      .populate("employee")
      .sort({ callDate: -1 });

    return res.status(200).json({
      success: true,
      total: calls.length,
      calls
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// View call history for one customer
const getCustomerCallHistory = async (req, res) => {
  try {
    const { customerId } = req.params;

    const calls = await CallHistory.find({
      customer: customerId
    })
      .populate("employee")
      .sort({ callDate: -1 });

    return res.status(200).json({
      success: true,
      total: calls.length,
      calls
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  addCallHistory,
  getAllCallHistory,
  getCustomerCallHistory
};
