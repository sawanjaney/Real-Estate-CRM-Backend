const Visit = require("../models/Visit");

// Schedule a property visit
const scheduleVisit = async (req, res) => {
    try {
        const {
            customerId,
            propertyId,
            visitDate,
            notes
        } = req.body;

        if (!customerId || !propertyId || !visitDate) {
            return res.status(400).json({
                success: false,
                message: "Customer, property and visit date are required"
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
            scheduledBy: req.user.id,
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
        const visits = await Visit.find({
            customerId: req.params.customerId
        }).sort({ visitDate: -1 });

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