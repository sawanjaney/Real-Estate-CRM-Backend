
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Attendance = require("../models/Attendance");
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Employee Check-in
router.post("/check-in", protect, async (req, res) => {
  try {
    const employeeId = req.user.id;
    const { latitude, longitude } = req.body;

    if (!mongoose.Types.ObjectId.isValid(employeeId)) {
      return res.status(400).json({
        message: "Invalid Employee ID",
      });
    }

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    const existingAttendance = await Attendance.findOne({
      employee: employeeId,
      checkIn: { $gte: startOfDay, $lt: endOfDay },
    });

    if (existingAttendance) {
      return res.status(400).json({
        message: "Already checked in today",
      });
    }

    const attendance = await Attendance.create({
      employee: employeeId,
      checkIn: new Date(),
      checkInLocation: { latitude, longitude },
      status: "Present",
    });

    res.status(201).json({
      message: "Check-in successful",
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      message: "Check-in failed",
      error: error.message,
    });
  }
});

// Employee Check-out
router.put("/check-out", protect, async (req, res) => {
  try {
    const employeeId = req.user.id;
    const { latitude, longitude } = req.body;

    if (!mongoose.Types.ObjectId.isValid(employeeId)) {
      return res.status(400).json({
        message: "Invalid Employee ID",
      });
    }

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    const attendance = await Attendance.findOne({
      employee: employeeId,
      checkOut: null,
      checkIn: { $gte: startOfDay, $lt: endOfDay },
    });

    if (!attendance) {
      return res.status(404).json({
        message: "No active check-in found",
      });
    }

    attendance.checkOut = new Date();
    attendance.checkOutLocation = { latitude, longitude };

    await attendance.save();

    res.status(200).json({
      message: "Check-out successful",
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      message: "Check-out failed",
      error: error.message,
    });
  }
});

// Employee Attendance History (own history or Admin)
router.get("/history/:employeeId", protect, async (req, res) => {
  try {
    const { employeeId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(employeeId)) {
      return res.status(400).json({
        message: "Invalid Employee ID",
      });
    }

    if (
      req.user.id !== employeeId &&
      req.user.role !== "Admin"
    ) {
      return res.status(403).json({
        message: "You can only view your own attendance history",
      });
    }

    const attendance = await Attendance.find({
      employee: employeeId,
    })
      .sort({ createdAt: -1 })
      .populate("employee", "name email");

    res.status(200).json({
      message: "Attendance history fetched successfully",
      totalRecords: attendance.length,
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch attendance history",
      error: error.message,
    });
  }
});

// Admin - Get All Attendance
router.get("/all", protect, authorizeRoles("Admin"), async (req, res) => {
  try {
    const attendance = await Attendance.find()
      .populate("employee", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "All attendance records fetched successfully",
      totalRecords: attendance.length,
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch attendance records",
      error: error.message,
    });
  }
});

// Admin - Update Attendance Status
router.put(
  "/update-status/:attendanceId",
  protect,
  authorizeRoles("Admin"),
  async (req, res) => {
    try {
      const { status } = req.body;
      const { attendanceId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(attendanceId)) {
        return res.status(400).json({
          message: "Invalid Attendance ID",
        });
      }

      const allowedStatus = ["Present", "Absent", "Half Day"];

      if (!allowedStatus.includes(status)) {
        return res.status(400).json({
          message: "Invalid attendance status",
        });
      }

      const attendance = await Attendance.findByIdAndUpdate(
        attendanceId,
        { status },
        { new: true, runValidators: true }
      );

      if (!attendance) {
        return res.status(404).json({
          message: "Attendance record not found",
        });
      }

      res.status(200).json({
        message: "Attendance status updated successfully",
        attendance,
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to update attendance status",
        error: error.message,
      });
    }
  }
);

// Admin - Attendance Summary
router.get(
  "/summary",
  protect,
  authorizeRoles("Admin"),
  async (req, res) => {
    try {
      const summary = await Attendance.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]);

      const totalRecords = await Attendance.countDocuments();

      const result = {
        totalRecords,
        present: 0,
        absent: 0,
        halfDay: 0,
      };

      summary.forEach((item) => {
        if (item._id === "Present") result.present = item.count;
        else if (item._id === "Absent") result.absent = item.count;
        else if (item._id === "Half Day") result.halfDay = item.count;
      });

      res.status(200).json({
        message: "Attendance summary fetched successfully",
        summary: result,
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to fetch attendance summary",
        error: error.message,
      });
    }
  }
);

module.exports = router;
