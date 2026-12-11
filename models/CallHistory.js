
const mongoose = require("mongoose");

const callHistorySchema = new mongoose.Schema(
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

    callDate: {
      type: Date,
      default: Date.now
    },

    callStatus: {
      type: String,
      enum: ["Answered", "Not Answered", "Busy", "Call Back"],
      required: true
    },

    duration: {
      type: Number,
      default: 0,
      min: 0
    },

    remarks: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("CallHistory", callHistorySchema);
