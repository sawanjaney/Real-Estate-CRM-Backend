
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const VisitEvidence = require("../models/VisitEvidence");
const Visit = require("../models/Visit");

const protect = require("../middleware/authMiddleware");

// Add Visit Evidence
router.post("/", protect, async (req, res) => {
  try {
    const { visit, evidenceType, fileUrl, description } = req.body;

    const employee = req.user.id;

    if (!visit || !evidenceType || !fileUrl) {
      return res.status(400).json({
        message: "Visit, Evidence Type and File URL are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(visit)) {
      return res.status(400).json({
        message: "Invalid Visit ID",
      });
    }

    const allowedTypes = ["Photo", "Selfie", "Audio", "Video"];

    if (!allowedTypes.includes(evidenceType)) {
      return res.status(400).json({
        message: "Invalid Evidence Type",
      });
    }

    const existingVisit = await Visit.findById(visit);

    if (!existingVisit) {
      return res.status(404).json({
        message: "Visit not found",
      });
    }

    // Only assigned employee or Admin can add evidence
    if (
      req.user.role !== "Admin" &&
      existingVisit.employee.toString() !== employee
    ) {
      return res.status(403).json({
        message: "You are not authorized to add evidence to this visit",
      });
    }

    const evidence = await VisitEvidence.create({
      visit,
      employee: existingVisit.employee,
      evidenceType,
      fileUrl,
      description,
    });

    res.status(201).json({
      message: "Visit evidence added successfully",
      evidence,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// Get Evidence By Visit
router.get("/visit/:visitId", protect, async (req, res) => {
  try {
    const { visitId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(visitId)) {
      return res.status(400).json({
        message: "Invalid Visit ID",
      });
    }

    const existingVisit = await Visit.findById(visitId);

    if (!existingVisit) {
      return res.status(404).json({
        message: "Visit not found",
      });
    }

    if (
      req.user.role !== "Admin" &&
      existingVisit.employee.toString() !== req.user.id
    ) {
      return res.status(403).json({
        message: "You are not authorized to view this evidence",
      });
    }

    const evidence = await VisitEvidence.find({
      visit: visitId,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      count: evidence.length,
      evidence,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// Get Evidence By Employee
router.get("/employee/:employeeId", protect, async (req, res) => {
  try {
    const { employeeId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(employeeId)) {
      return res.status(400).json({
        message: "Invalid Employee ID",
      });
    }

    if (
      req.user.role !== "Admin" &&
      req.user.id !== employeeId
    ) {
      return res.status(403).json({
        message: "You are not authorized to view this employee's evidence",
      });
    }

    const evidence = await VisitEvidence.find({
      employee: employeeId,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      count: evidence.length,
      evidence,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;
