
const CustomerInterest = require("../models/CustomerInterest");
const Customer = require("../models/Customer");

// Add or update customer interest
const updateCustomerInterest = async (req, res) => {
  try {
    const {
      customerId,
      employeeId,
      interestStatus,
      remarks
    } = req.body;

    if (!customerId || !employeeId || !interestStatus) {
      return res.status(400).json({
        success: false,
        message: "Customer ID, employee ID and interest status are required"
      });
    }

    if (!["Interested", "Not Interested"].includes(interestStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interest status"
      });
    }

    const customer = await Customer.findById(customerId);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    const interest = await CustomerInterest.findOneAndUpdate(
      {
        customer: customerId,
        employee: employeeId
      },
      {
        interestStatus,
        remarks,
        updatedAt: new Date()
      },
      {
        new: true,
        upsert: true,
        runValidators: true
      }
    );

    // Update the customer's main status
    customer.status = interestStatus;
    await customer.save();

    res.status(200).json({
      success: true,
      message: "Customer interest updated successfully",
      interest
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// View all customer interest records
const getCustomerInterests = async (req, res) => {
  try {
    const interests = await CustomerInterest.find()
      .populate("customer")
      .populate("employee")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: interests.length,
      interests
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// View interest status of one customer
const getInterestByCustomer = async (req, res) => {
  try {
    const interest = await CustomerInterest.find({
      customer: req.params.customerId
    }).populate("employee");

    res.status(200).json({
      success: true,
      interests: interest
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  updateCustomerInterest,
  getCustomerInterests,
  getInterestByCustomer
};
