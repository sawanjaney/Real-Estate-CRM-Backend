
const mongoose = require("mongoose");

const visitEvidenceSchema = new mongoose.Schema(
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

    evidenceType: {
      type: String,
      enum: ["Photo", "Selfie", "Audio", "Video"],
      required: true,
    },

    fileUrl: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("VisitEvidence", visitEvidenceSchema);
