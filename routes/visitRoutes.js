
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Visit = require("../models/Visit");
const VisitEvidence = require("../models/VisitEvidence");

// Create Visit
router.post("/", async (req, res) => {
  try {
    const {
      employee,
      customer,
      scheduledDate,
      notes,
      location,
    } = req.body;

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
    res.status(500).json({
      message: error.message,
    });
  }
});

// Get All Visits
router.get("/", async (req, res) => {
  try {
    const visits = await Visit.find().sort({ createdAt: -1 });

    res.status(200).json({
      count: visits.length,
      visits,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// Get Visits By Employee
router.get("/employee/:employeeId", async (req, res) => {
  try {
    const { employeeId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(employeeId)) {
      return res.status(400).json({
        message: "Invalid Employee ID",
      });
    }

    const visits = await Visit.find({
      employee: employeeId,
    }).sort({ scheduledDate: -1 });

    res.status(200).json({
      count: visits.length,
      visits,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// Update Visit Status
router.put("/:visitId/status", async (req, res) => {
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

    const visit = await Visit.findByIdAndUpdate(
      visitId,
      { visitStatus },
      { new: true, runValidators: true }
    );

    if (!visit) {
      return res.status(404).json({
        message: "Visit not found",
      });
    }

    res.status(200).json({
      message: "Visit status updated successfully",
      visit,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});


// Get Visit By ID
router.get("/:visitId", async (req, res) => {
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

    res.status(200).json({
      visit,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});


// Update Visit Details
router.put("/:visitId", async (req, res) => {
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

    const visit = await Visit.findByIdAndUpdate(
      visitId,
      updates,
      { new: true, runValidators: true }
    );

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
    res.status(500).json({
      message: error.message,
    });
  }
});



// Delete Visit
router.delete("/:visitId", async (req, res) => {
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
    res.status(500).json({
      message: error.message,
    });
  }
});


module.exports = router;
