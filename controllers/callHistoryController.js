const CallHistory = require("../models/CallHistory");
const Customer = require("../models/Customer");
const maskPhone = require("../utils/phoneMask");

// Format call history and mask customer phone numbers
const formatCall = (call) => {
  const data = call.toObject();

  if (data.customer) {
    data.customer.phone = maskPhone(data.customer.phone);

    if (data.customer.alternatePhone) {
      data.customer.alternatePhone =
        maskPhone(data.customer.alternatePhone);
    }
  }

  return data;
};

// Add call history
const addCallHistory = async (req, res) => {
  try {
    const {
      customerId,
      callStatus,
      duration,
      remarks
    } = req.body;

    const employeeId = req.user.id;

    if (!customerId || !callStatus) {
      return res.status(400).json({
        success: false,
        message: "Customer ID and call status are required"
      });
    }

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

    const customer = await Customer.findById(customerId);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    const callDuration =
      duration === undefined ? 0 : Number(duration);

    if (!Number.isFinite(callDuration) || callDuration < 0) {
      return res.status(400).json({
        success: false,
        message: "Call duration must be a valid non-negative number"
      });
    }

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
      .populate("employee", "-password")
      .sort({ callDate: -1 });

    return res.status(200).json({
      success: true,
      total: calls.length,
      calls: calls.map(formatCall)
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
      .populate("customer")
      .populate("employee", "-password")
      .sort({ callDate: -1 });

    return res.status(200).json({
      success: true,
      total: calls.length,
      calls: calls.map(formatCall)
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