require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

// Additional modules
const attendanceRoutes = require("./routes/attendanceRoutes");
const recordingRoutes = require("./routes/recordingRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const visitEvidenceRoutes = require("./routes/visitEvidenceRoutes");
// Member 1 - Authentication routes
const authRoutes = require("./routes/authRoutes");
const employeeRoutes = require("./routes/employeeRoutes");

// Member 2 - Customer Management routes
const customerRoutes = require("./routes/customerRoutes");
const customerAssignmentRoutes = require("./routes/customerAssignmentRoutes");
const customerInterestRoutes = require("./routes/customerInterestRoutes");
const callHistoryRoutes = require("./routes/callHistoryRoutes");
const excelImportRoutes = require("./routes/excelImportRoutes");

// Member 3 - Inside Sales routes
const followUpRoutes = require("./routes/followUpRoutes");
const insideSalesRoutes = require("./routes/insideSalesRoutes");
const whatsappRoutes = require("./routes/whatsappRoutes");
const visitRoutes = require("./routes/visitRoutes");
const insideSalesVisitRoutes = require("./routes/insideSalesVisitRoutes");


// Middleware
// Middleware
app.use(cors({
   origin: [
    "https://real-estate-management-system-rose-beta.vercel.app",
    "https://real-estate-management-system-2wqc9l3yl-nishchitha1.vercel.app",
    "https://real-estate-management-system.vercel.app"
],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
}));

app.use(express.json());
app.use("/uploads", express.static("uploads"));

// Additional API routes
app.use("/api/attendance", attendanceRoutes);
app.use("/api/recordings", recordingRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/visit-evidence", visitEvidenceRoutes);

// Member 1 - Authentication API routes
app.use("/api/auth", authRoutes);
app.use("/api/employees", employeeRoutes);

// Member 2 - Customer Management API routes
app.use("/api/customers", customerRoutes);
app.use("/api/customer-assignments", customerAssignmentRoutes);
app.use("/api/customer-interest", customerInterestRoutes);
app.use("/api/call-history", callHistoryRoutes);
app.use("/api/customers/import-excel", excelImportRoutes);

// Member 3 - Inside Sales API routes
app.use("/api/followups", followUpRoutes);
app.use("/api/inside-sales", insideSalesRoutes);
app.use("/api/whatsapp", whatsappRoutes);
app.use("/api/visits", visitRoutes);
app.use("/api/inside-sales/visits", insideSalesVisitRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Real Estate CRM Backend is running!");
});

// Server
const PORT = process.env.PORT || 5000;

// Connect MongoDB and start server
const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();
