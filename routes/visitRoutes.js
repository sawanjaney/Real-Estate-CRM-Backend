const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Visit = require("../models/Visit");
const VisitEvidence = require("../models/VisitEvidence");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const fs = require("fs");
const path = require("path");
const uploadVisitEvidence = require("../middleware/uploadVisitEvidence");

// Create Visit - Admin only
router.post("/", protect, authorizeRoles("Admin"), async (req, res) => {
  try {
    const { employee, customer, scheduledDate, notes, location } = req.body;

    if (!employee || !customer || !scheduledDate) {
      return res.status(400).json({
        message: "Employee, Customer and Scheduled Date are required",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(employee) ||
      !mongoose.Types.ObjectId.isValid(customer)
    ) {
      return res.status(400).json({
        message: "Invalid Employee or Customer ID",
      });
    }

    const visit = await Visit.create({
      employee,
      customer,
      scheduledDate,
      notes,
      location,
    });

    res.status(201).json({
      message: "Visit created successfully",
      visit,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get All Visits - Admin only
router.get("/", protect, authorizeRoles("Admin"), async (req, res) => {
  try {
    const visits = await Visit.find().sort({ createdAt: -1 });

    res.status(200).json({
      count: visits.length,
      visits,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get Visits By Employee - Own visits or Admin
router.get("/employee/:employeeId", protect, async (req, res) => {
  try {
    const { employeeId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(employeeId)) {
      return res.status(400).json({
        message: "Invalid Employee ID",
      });
    }

    if (req.user.role !== "Admin" && req.user.id !== employeeId) {
      return res.status(403).json({
        message: "You are not authorized to view these visits",
      });
    }

    const visits = await Visit.find({
      employee: employeeId,
    })
      .populate("customer", "name email address propertyType budget status")
      .sort({ scheduledDate: -1 });

    res.status(200).json({
      count: visits.length,
      visits,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Upload Visit Selfie - Assigned employee only
router.post(
  "/:visitId/evidence",
  protect,
  uploadVisitEvidence.single("file"),
  async (req, res) => {
    try {
      const { visitId } = req.params;
      const { description } = req.body;

      if (!mongoose.Types.ObjectId.isValid(visitId)) {
        if (req.file) {
          fs.unlinkSync(req.file.path);
        }

        return res.status(400).json({
          message: "Invalid Visit ID",
        });
      }

      if (!req.file) {
        return res.status(400).json({
          message: "Please upload a selfie",
        });
      }

      const visit = await Visit.findById(visitId);

      if (!visit) {
        fs.unlinkSync(req.file.path);

        return res.status(404).json({
          message: "Visit not found",
        });
      }

      if (visit.employee.toString() !== req.user.id) {
        fs.unlinkSync(req.file.path);

        return res.status(403).json({
          message: "You are not authorized to upload evidence for this visit",
        });
      }

      const fileUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

      const evidence = await VisitEvidence.create({
        visit: visitId,
        employee: req.user.id,
        evidenceType: "Selfie",
        fileUrl,
        description: description || "",
      });

      res.status(201).json({
        message: "Visit selfie uploaded successfully",
        evidence,
      });
    } catch (error) {
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }

      res.status(500).json({
        message: error.message,
      });
    }
  },
);

// Get Visit Evidence - Assigned employee or Admin
router.get("/:visitId/evidence", protect, async (req, res) => {
  try {
    const { visitId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(visitId)) {
      return res.status(400).json({
        message: "Invalid Visit ID",
      });
    }

    const visit = await Visit.findById(visitId);

    if (!visit) {
      return res.status(404).json({
        message: "Visit not found",
      });
    }

    if (
      req.user.role !== "Admin" &&
      visit.employee.toString() !== req.user.id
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

// Update Visit Status - Assigned employee or Admin
router.put("/:visitId/status", protect, async (req, res) => {
  try {
    const { visitId } = req.params;
    const { visitStatus } = req.body;

    const allowedStatus = [
      "Scheduled",
      "In Progress",
      "Completed",
      "Cancelled",
    ];

    if (!mongoose.Types.ObjectId.isValid(visitId)) {
      return res.status(400).json({
        message: "Invalid Visit ID",
      });
    }

    if (!allowedStatus.includes(visitStatus)) {
      return res.status(400).json({
        message: "Invalid Visit Status",
      });
    }

    const visit = await Visit.findById(visitId);

    if (!visit) {
      return res.status(404).json({
        message: "Visit not found",
      });
    }

    if (
      req.user.role !== "Admin" &&
      visit.employee.toString() !== req.user.id
    ) {
      return res.status(403).json({
        message: "You are not authorized to update this visit",
      });
    }

    visit.visitStatus = visitStatus;
    await visit.save();

    res.status(200).json({
      message: "Visit status updated successfully",
      visit,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get Visit By ID - Assigned employee or Admin
router.get("/:visitId", protect, async (req, res) => {
  try {
    const { visitId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(visitId)) {
      return res.status(400).json({
        message: "Invalid Visit ID",
      });
    }

    const visit = await Visit.findById(visitId);

    if (!visit) {
      return res.status(404).json({
        message: "Visit not found",
      });
    }

    if (
      req.user.role !== "Admin" &&
      visit.employee.toString() !== req.user.id
    ) {
      return res.status(403).json({
        message: "You are not authorized to view this visit",
      });
    }

    res.status(200).json({ visit });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update Visit Details - Admin only
router.put("/:visitId", protect, authorizeRoles("Admin"), async (req, res) => {
  try {
    const { visitId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(visitId)) {
      return res.status(400).json({
        message: "Invalid Visit ID",
      });
    }

    const allowedFields = [
      "employee",
      "customer",
      "scheduledDate",
      "notes",
      "location",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (
      updates.employee &&
      !mongoose.Types.ObjectId.isValid(updates.employee)
    ) {
      return res.status(400).json({
        message: "Invalid Employee ID",
      });
    }

    if (
      updates.customer &&
      !mongoose.Types.ObjectId.isValid(updates.customer)
    ) {
      return res.status(400).json({
        message: "Invalid Customer ID",
      });
    }

    const visit = await Visit.findByIdAndUpdate(visitId, updates, {
      new: true,
      runValidators: true,
    });

    if (!visit) {
      return res.status(404).json({
        message: "Visit not found",
      });
    }

    res.status(200).json({
      message: "Visit updated successfully",
      visit,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete Visit - Admin only
router.delete(
  "/:visitId",
  protect,
  authorizeRoles("Admin"),
  async (req, res) => {
    try {
      const { visitId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(visitId)) {
        return res.status(400).json({
          message: "Invalid Visit ID",
        });
      }

      const visit = await Visit.findByIdAndDelete(visitId);

      if (!visit) {
        return res.status(404).json({
          message: "Visit not found",
        });
      }

      await VisitEvidence.deleteMany({ visit: visitId });

      res.status(200).json({
        message: "Visit and its evidence deleted successfully",
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },
);

module.exports = router;
