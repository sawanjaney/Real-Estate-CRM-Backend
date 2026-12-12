const FollowUp = require("../models/FollowUp");
const Customer = require("../models/Customer");
const mongoose = require("mongoose");

// Add a new follow-up
const addFollowUp = async (req, res) => {
    try {
        const {
            customerId,
            executiveId,
            followUpType,
            notes,
            customerResponse,
            nextFollowUpDate,
            status
        } = req.body;

        if (!customerId || !executiveId || !followUpType || !notes) {
            return res.status(400).json({
                success: false,
                message: "Customer ID, executive ID, follow-up type and notes are required"
            });
        }

        if (
            !mongoose.Types.ObjectId.isValid(customerId) ||
            !mongoose.Types.ObjectId.isValid(executiveId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid customer ID or executive ID"
            });
        }

        const customer = await Customer.findById(customerId);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        const followUp = new FollowUp({
            customerId,
            executiveId,
            followUpType,
            notes,
            customerResponse,
            nextFollowUpDate,
            status
        });

        await followUp.save();

        res.status(201).json({
            success: true,
            message: "Follow-up added successfully",
            data: followUp
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get follow-up history of a customer
const getCustomerFollowUps = async (req, res) => {
    try {
        const { customerId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(customerId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid customer ID"
            });
        }

        const followUps = await FollowUp.find({ customerId })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: followUps.length,
            data: followUps
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    addFollowUp,
    getCustomerFollowUps
};