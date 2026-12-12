const CustomerInterest = require("../models/CustomerInterest");
const Customer = require("../models/Customer");
const maskPhone = require("../utils/phoneMask");

// Format interest record and mask customer phone numbers
const formatInterest = (interest) => {
  const data = interest.toObject();

  if (data.customer) {
    data.customer.phone = maskPhone(data.customer.phone);

    if (data.customer.alternatePhone) {
      data.customer.alternatePhone =
        maskPhone(data.customer.alternatePhone);
    }
  }

  return data;
};

// Add or update customer interest
const updateCustomerInterest = async (req, res) => {
  try {
    const { customerId, interestStatus, remarks } = req.body;
    const employeeId = req.user.id;

    if (!customerId || !interestStatus) {
      return res.status(400).json({
        success: false,
        message: "Customer ID and interest status are required"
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
        remarks
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    customer.status = interestStatus;
    await customer.save();

    res.status(200).json({
      success: true,
      message: "Customer interest updated successfully",
      interest: formatInterest(interest)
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
      .populate("employee", "-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: interests.length,
      interests: interests.map(formatInterest)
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
    const interests = await CustomerInterest.find({
      customer: req.params.customerId
    })
      .populate("customer")
      .populate("employee", "-password");

    res.status(200).json({
      success: true,
      total: interests.length,
      interests: interests.map(formatInterest)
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