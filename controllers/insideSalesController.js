const Customer = require("../models/Customer");
const CustomerAssignment = require("../models/CustomerAssignment");
const CustomerInterest = require("../models/CustomerInterest");
const mongoose = require("mongoose");

// Mask phone number (show only last 4 digits)
const maskPhoneNumber = (phone) => {
    if (!phone) return null;

    const phoneString = String(phone);

    return "*".repeat(Math.max(0, phoneString.length - 4)) +
        phoneString.slice(-4);
};

// View customers assigned to an inside sales executive
const getAssignedCustomers = async (req, res) => {
    try {
        const { employeeId } = req.query;

        if (!employeeId || !mongoose.Types.ObjectId.isValid(employeeId)) {
            return res.status(400).json({
                success: false,
                message: "Valid employee ID is required"
            });
        }

        // Retrieve all assignments, newest first
        const assignments = await CustomerAssignment.find()
            .populate("customer")
            .sort({ assignedAt: -1 });

        const latestAssignments = new Map();

        // Identify the latest assignment for each customer
        assignments.forEach((assignment) => {
            if (assignment.customer) {
                const customerId = assignment.customer._id.toString();

                if (!latestAssignments.has(customerId)) {
                    latestAssignments.set(customerId, assignment);
                }
            }
        });

        // Return only customers currently assigned to this inside sales employee
        const customers = Array.from(latestAssignments.values())
            .filter((assignment) =>
                assignment.employee.toString() === employeeId &&
                assignment.assignmentType === "inside_sales"
            )
            .map((assignment) => assignment.customer);

        // Mask customer phone numbers
        const maskedCustomers = customers.map((customer) => ({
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

// View customer details
const getCustomerDetails = async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.customerId);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        // Mask customer phone number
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

// Update customer interest/status
const updateCustomerStatus = async (req, res) => {
    try {
        const { status, employeeId, remarks } = req.body;
        const { customerId } = req.params;

        if (!employeeId || !mongoose.Types.ObjectId.isValid(employeeId)) {
            return res.status(400).json({
                success: false,
                message: "Valid employee ID is required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(customerId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid customer ID"
            });
        }

        if (!["Interested", "Not Interested"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be Interested or Not Interested"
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
                interestStatus: status,
                remarks,
                updatedAt: new Date()
            },
            {
                new: true,
                upsert: true,
                runValidators: true
            }
        );

        customer.status = status;
        await customer.save();

        // Mask customer phone number in response
        const customerData = customer.toObject();
        customerData.phone = maskPhoneNumber(customerData.phone);

        res.status(200).json({
            success: true,
            message: "Customer interest updated successfully",
            data: {
                customer: customerData,
                interest
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Transfer interested customer to outside sales
const transferCustomer = async (req, res) => {
    try {
        const { insideSalesId, outsideSalesId, assignedBy } = req.body;
        const { customerId } = req.params;

        if (
            !mongoose.Types.ObjectId.isValid(customerId) ||
            !mongoose.Types.ObjectId.isValid(insideSalesId) ||
            !mongoose.Types.ObjectId.isValid(outsideSalesId) ||
            !mongoose.Types.ObjectId.isValid(assignedBy)
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid customer, inside sales, outside sales and assignedBy IDs are required"
            });
        }

        const customer = await Customer.findById(customerId);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        // Verify the customer is currently assigned to this inside sales executive
        const latestAssignment = await CustomerAssignment.findOne({
            customer: customerId
        }).sort({ assignedAt: -1 });

        if (
            !latestAssignment ||
            latestAssignment.employee.toString() !== insideSalesId ||
            latestAssignment.assignmentType !== "inside_sales"
        ) {
            return res.status(400).json({
                success: false,
                message: "Customer is not currently assigned to this inside sales executive"
            });
        }

        // Check interest recorded by this inside sales executive
        const interest = await CustomerInterest.findOne({
            customer: customerId,
            employee: insideSalesId,
            interestStatus: "Interested"
        });

        if (!interest) {
            return res.status(400).json({
                success: false,
                message: "Customer must be marked Interested by the assigned inside sales executive"
            });
        }

        // Create outside sales assignment while preserving assignment history
        const assignment = await CustomerAssignment.create({
            customer: customerId,
            employee: outsideSalesId,
            assignedBy,
            assignmentType: "outside_sales"
        });

        res.status(200).json({
            success: true,
            message: "Customer transferred to outside sales successfully",
            data: assignment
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