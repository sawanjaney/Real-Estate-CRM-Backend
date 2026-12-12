
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Recording = require("../models/Recording");
const Visit = require("../models/Visit");

// Add Recording
router.post("/", async (req, res) => {
  try {
    const {
      visit,
      employee,
      mediaType,
      fileUrl,
      consentGiven,
    } = req.body;

    if (!visit || !employee || !mediaType || !fileUrl) {
      return res.status(400).json({
        success: false,
        message: "Visit, Employee, Media Type and File URL are required",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(visit) ||
      !mongoose.Types.ObjectId.isValid(employee)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid Visit or Employee ID",
      });
    }

    if (!["audio", "selfie"].includes(mediaType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Media Type",
      });
    }

    if (consentGiven !== true) {
      return res.status(400).json({
        success: false,
        message: "Customer consent is required",
      });
    }

    const existingVisit = await Visit.findById(visit);

    if (!existingVisit) {
      return res.status(404).json({
        success: false,
        message: "Visit not found",
      });
    }

    const recording = await Recording.create({
      visit,
      employee,
      mediaType,
      fileUrl,
      consentGiven: true,
      consentAt: new Date(),
    });

    res.status(201).json({
      success: true,
      message: "Recording saved successfully",
      recording,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get Recordings By Visit
router.get("/visit/:visitId", async (req, res) => {
  try {
    const { visitId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(visitId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Visit ID",
      });
    }

    const recordings = await Recording.find({
      visit: visitId,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: recordings.length,
      recordings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get Recordings By Employee
router.get("/employee/:employeeId", async (req, res) => {
  try {
    const { employeeId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(employeeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Employee ID",
      });
    }

    const recordings = await Recording.find({
      employee: employeeId,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: recordings.length,
      recordings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
