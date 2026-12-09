const Customer = require("../models/Customer");

// Mask phone number (show only last 4 digits)
const maskPhoneNumber = (phone) => {
    if (!phone) return null;

    const phoneString = String(phone);

    return "*".repeat(Math.max(0, phoneString.length - 4)) +
        phoneString.slice(-4);
};


// View assigned customers
const getAssignedCustomers = async (req, res) => {
    try {
        const executiveId = req.user.id;

        const customers = await Customer.find({
            assignedTo: executiveId
        });

        const maskedCustomers = customers.map(customer => ({
            ...customer.toObject(),
            phone: maskPhoneNumber(customer.phone)
        }));

        res.status(200).json({
            success: true,
            count: maskedCustomers.length,
            data: maskedCustomers
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// View individual customer details
const getCustomerDetails = async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.customerId);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        const customerData = customer.toObject();

        customerData.phone = maskPhoneNumber(customerData.phone);

        res.status(200).json({
            success: true,
            data: customerData
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Update customer status
const updateCustomerStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Interested",
            "Not Interested",
            "Follow-up Required"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid customer status"
            });
        }

        const customer = await Customer.findByIdAndUpdate(
            req.params.customerId,
            { status },
            { new: true, runValidators: true }
        );

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Customer status updated successfully",
            data: customer
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Transfer interested customer to Outside Sales
const transferCustomer = async (req, res) => {
    try {
        const { customerId } = req.params;
        const { outsideSalesId } = req.body;

        if (!outsideSalesId) {
            return res.status(400).json({
                success: false,
                message: "Outside Sales employee ID is required"
            });
        }

        const customer = await Customer.findById(customerId);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        if (customer.status !== "Interested") {
            return res.status(400).json({
                success: false,
                message: "Only interested customers can be transferred"
            });
        }

        customer.assignedTo = outsideSalesId;
        customer.assignedDepartment = "Outside Sales";

        await customer.save();

        res.status(200).json({
            success: true,
            message: "Customer transferred successfully to Outside Sales",
            data: customer
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getAssignedCustomers,
    getCustomerDetails,
    updateCustomerStatus,
    transferCustomer
};