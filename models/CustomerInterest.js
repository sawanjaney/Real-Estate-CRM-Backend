
const mongoose = require("mongoose");

const customerInterestSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true
    },

    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    interestStatus: {
      type: String,
      enum: ["Interested", "Not Interested"],
      required: true
    },

    remarks: {
      type: String,
      trim: true
    },

    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "CustomerInterest",
  customerInterestSchema
);
