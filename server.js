
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

require("dotenv").config();

const app = express();

// Import routes
const uploadRoutes = require("./routes/uploadRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const visitRoutes = require("./routes/visitRoutes");
const visitEvidenceRoutes = require("./routes/visitEvidenceRoutes");
const recordingRoutes = require("./routes/recordingRoutes");

// Middleware
app.use(cors());
app.use(express.json());

// Upload API routes
app.use("/api/uploads", uploadRoutes);

// Attendance API routes
app.use("/api/attendance", attendanceRoutes);
app.use("/api/visits", visitRoutes);
app.use("/api/visit-evidence", visitEvidenceRoutes);
app.use("/api/recordings", recordingRoutes);

// Static uploads folder
const uploadsPath = path.join(__dirname, "uploads");

console.log("UPLOADS PATH:", uploadsPath);

console.log(
  "SELFIE EXISTS:",
  fs.existsSync(
    path.join(uploadsPath, "1796894528074-990338814.png")
  )
);

app.use("/uploads", express.static(uploadsPath));

// Home route
app.get("/", (req, res) => {
  res.send("Real Estate CRM Backend is running!");
});

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
