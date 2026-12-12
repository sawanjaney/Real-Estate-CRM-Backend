const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();
const connectDB = require("./config/db");

// Inside Sales routes
const followUpRoutes = require("./routes/followUpRoutes");
const insideSalesRoutes = require("./routes/insideSalesRoutes");
const whatsappRoutes = require("./routes/whatsappRoutes");
const visitRoutes = require("./routes/visitRoutes");

// Customer Management routes
const customerRoutes = require("./routes/customerRoutes");
const customerAssignmentRoutes = require("./routes/customerAssignmentRoutes");
const customerInterestRoutes = require("./routes/customerInterestRoutes");
const callHistoryRoutes = require("./routes/callHistoryRoutes");
const excelImportRoutes = require("./routes/excelImportRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Inside Sales API routes
// Inside Sales API routes
app.use("/api/followups", followUpRoutes);
app.use("/api/inside-sales", insideSalesRoutes);
app.use("/api/whatsapp", whatsappRoutes);
app.use("/api/inside-sales/visits", visitRoutes);

// Customer Management API routes
app.use("/api/customers", customerRoutes);
app.use("/api/customer-assignments", customerAssignmentRoutes);
app.use("/api/customer-interest", customerInterestRoutes);
app.use("/api/call-history", callHistoryRoutes);
app.use("/api/customers/import-excel", excelImportRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Real Estate CRM Backend is running!");
});

// Server
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});