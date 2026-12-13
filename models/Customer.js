
const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      trim: true,
      lowercase: true
    },

    phone: {
      type: String,
      required: true,
      trim: true
    },

    alternatePhone: {
      type: String,
      trim: true
    },

    address: {
      type: String,
      trim: true
    },

    propertyType: {
      type: String,
      trim: true
    },

    budget: {
      type: Number,
      min: 0
    },

    status: {
      type: String,
      enum: ["New", "Interested", "Not Interested"],
      default: "New"
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Customer", customerSchema);
