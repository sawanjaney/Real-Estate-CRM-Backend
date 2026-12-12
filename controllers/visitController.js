const Visit = require("../models/InsideSalesVisit");
const Customer = require("../models/Customer");
const mongoose = require("mongoose");

// Schedule a property visit
const scheduleVisit = async (req, res) => {
    try {
        const {
            customerId,
            propertyId,
            scheduledBy,
            visitDate,
            notes
        } = req.body;

        if (!customerId || !propertyId || !scheduledBy || !visitDate) {
            return res.status(400).json({
                success: false,
                message: "Customer, property, employee and visit date are required"
            });
        }

        if (
            !mongoose.Types.ObjectId.isValid(customerId) ||
            !mongoose.Types.ObjectId.isValid(scheduledBy)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid customer ID or employee ID"
            });
        }

        const customer = await Customer.findById(customerId);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        const scheduledDate = new Date(visitDate);

        if (isNaN(scheduledDate.getTime()) || scheduledDate <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid future visit date"
            });
        }

        const visit = new Visit({
            customerId,
            propertyId,
            scheduledBy,
            visitDate: scheduledDate,
            notes,
            status: "Scheduled"
        });

        await visit.save();

        res.status(201).json({
            success: true,
            message: "Property visit scheduled successfully",
            data: visit
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// View customer visit history
const getCustomerVisits = async (req, res) => {
    try {
        const { customerId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(customerId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid customer ID"
            });
        }

        const visits = await Visit.find({ customerId })
            .sort({ visitDate: -1 });

        res.status(200).json({
            success: true,
            count: visits.length,
            data: visits
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    scheduleVisit,
    getCustomerVisits
};