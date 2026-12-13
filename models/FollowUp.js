const mongoose = require("mongoose");

const followUpSchema = new mongoose.Schema(
    {
        customerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Customer",
            required: true
        },

        executiveId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        followUpType: {
            type: String,
            enum: ["Call", "WhatsApp", "Meeting", "Email"],
            required: true
        },

        notes: {
            type: String,
            required: true
        },

        customerResponse: {
            type: String
        },

        nextFollowUpDate: {
            type: Date
        },

        status: {
            type: String,
            enum: ["Interested", "Not Interested", "Follow-up Required"],
            default: "Follow-up Required"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("FollowUp", followUpSchema);