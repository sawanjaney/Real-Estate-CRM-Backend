
const express = require("express");
const router = express.Router();

const upload = require("../utils/upload");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Allowed upload roles
const uploadAccess = [
  protect,
  authorizeRoles("Admin", "Inside Sales", "Outside Sales"),
];

// Selfie upload
router.post(
  "/selfie",
  ...uploadAccess,
  upload.single("file"),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Selfie is required",
      });
    }

    res.status(200).json({
      success: true,
      message: "Selfie uploaded successfully",
      file: req.file.filename,
      fileUrl: `/uploads/${req.file.filename}`,
    });
  }
);

// Photo upload
router.post(
  "/photo",
  ...uploadAccess,
  upload.single("file"),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Photo is required",
      });
    }

    res.status(200).json({
      success: true,
      message: "Photo uploaded successfully",
      file: req.file.filename,
      fileUrl: `/uploads/${req.file.filename}`,
    });
  }
);

// Audio upload
router.post(
  "/audio",
  ...uploadAccess,
  upload.single("file"),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Audio file is required",
      });
    }

    res.status(200).json({
      success: true,
      message: "Audio uploaded successfully",
      file: req.file.filename,
      fileUrl: `/uploads/${req.file.filename}`,
    });
  }
);

// Video upload
router.post(
  "/video",
  ...uploadAccess,
  upload.single("file"),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Video is required",
      });
    }

    res.status(200).json({
      success: true,
      message: "Video uploaded successfully",
      file: req.file.filename,
      fileUrl: `/uploads/${req.file.filename}`,
    });
  }
);

module.exports = router;
