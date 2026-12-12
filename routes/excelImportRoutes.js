const express = require("express");
const multer = require("multer");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  importCustomers
} = require("../controllers/excelImportController");

// Store uploaded Excel file in memory
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 20 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    const allowedExtensions = [".xlsx"];

    const extension = file.originalname
      .toLowerCase()
      .slice(file.originalname.lastIndexOf("."));

    if (allowedExtensions.includes(extension)) {
      cb(null, true);
    } else {
      cb(new Error("Only .xlsx Excel files are allowed"));
    }
  }
});

// Excel customer import API
router.post("/", protect, upload.single("file"), importCustomers);

module.exports = router;