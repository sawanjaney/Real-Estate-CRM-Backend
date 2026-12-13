
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Recording = require("../models/Recording");
const Visit = require("../models/Visit");

const protect = require("../middleware/authMiddleware");

// Add Recording
router.post("/", protect, async (req, res) => {
  try {
    const {
      visit,
      mediaType,
      fileUrl,
      consentGiven,
    } = req.body;

    const employee = req.user.id;

    if (!visit || !mediaType || !fileUrl) {
      return res.status(400).json({
        success: false,
        message: "Visit, Media Type and File URL are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(visit)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Visit ID",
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

    // Only assigned employee or Admin can add recording
    if (
      req.user.role !== "Admin" &&
      existingVisit.employee.toString() !== employee
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to add recording to this visit",
      });
    }

    const recording = await Recording.create({
      visit,
      employee: existingVisit.employee,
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
router.get("/visit/:visitId", protect, async (req, res) => {
  try {
    const { visitId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(visitId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Visit ID",
      });
    }

    const existingVisit = await Visit.findById(visitId);

    if (!existingVisit) {
      return res.status(404).json({
        success: false,
        message: "Visit not found",
      });
    }

    if (
      req.user.role !== "Admin" &&
      existingVisit.employee.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view these recordings",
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
router.get("/employee/:employeeId", protect, async (req, res) => {
  try {
    const { employeeId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(employeeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Employee ID",
      });
    }

    if (
      req.user.role !== "Admin" &&
      req.user.id !== employeeId
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view these recordings",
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
