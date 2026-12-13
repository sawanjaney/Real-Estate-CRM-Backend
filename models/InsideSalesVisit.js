const mongoose = require("mongoose");

const insideSalesVisitSchema = new mongoose.Schema(
    {
        customerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Customer",
            required: true
        },

        propertyId: {
            type: String,
            required: true,
            trim: true
        },

        scheduledBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        visitDate: {
            type: Date,
            required: true
        },

        notes: {
            type: String,
            default: ""
        },

        status: {
            type: String,
            enum: ["Scheduled", "Completed", "Cancelled"],
            default: "Scheduled"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "InsideSalesVisit",
    insideSalesVisitSchema
);