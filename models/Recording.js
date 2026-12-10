
const mongoose = require("mongoose");

const recordingSchema = new mongoose.Schema(
  {
    visit: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Visit",
      required: true,
    },

    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    mediaType: {
      type: String,
      enum: ["audio", "selfie"],
      required: true,
    },

    fileUrl: {
      type: String,
      required: true,
    },

    consentGiven: {
      type: Boolean,
      required: true,
    },

    consentAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Recording", recordingSchema);
