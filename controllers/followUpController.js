const FollowUp = require("../models/FollowUp");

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