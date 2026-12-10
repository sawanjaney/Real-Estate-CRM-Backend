
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const VisitEvidence = require("../models/VisitEvidence");
const Visit = require("../models/Visit");

// Add Visit Evidence
router.post("/", async (req, res) => {
  try {
    const {
      visit,
      employee,
      evidenceType,
      fileUrl,
      description,
    } = req.body;

    if (!visit || !employee || !evidenceType || !fileUrl) {
      return res.status(400).json({
        message: "Visit, Employee, Evidence Type and File URL are required",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(visit) ||
      !mongoose.Types.ObjectId.isValid(employee)
    ) {
      return res.status(400).json({
        message: "Invalid Visit or Employee ID",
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

    const evidence = await VisitEvidence.create({
      visit,
      employee,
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
router.get("/visit/:visitId", async (req, res) => {
  try {
    const { visitId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(visitId)) {
      return res.status(400).json({
        message: "Invalid Visit ID",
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
router.get("/employee/:employeeId", async (req, res) => {
  try {
    const { employeeId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(employeeId)) {
      return res.status(400).json({
        message: "Invalid Employee ID",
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
