
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// Customer routes
const customerRoutes = require("./routes/customerRoutes");
app.use("/api/customers", customerRoutes);

// Customer assignment routes
const customerAssignmentRoutes = require("./routes/customerAssignmentRoutes");
app.use("/api/customer-assignments", customerAssignmentRoutes);

// Customer interest routes
const customerInterestRoutes = require("./routes/customerInterestRoutes");
app.use("/api/customer-interest", customerInterestRoutes);

// Call history routes
const callHistoryRoutes = require("./routes/callHistoryRoutes");
app.use("/api/call-history", callHistoryRoutes);
// Excel customer import routes
const excelImportRoutes = require("./routes/excelImportRoutes");
app.use("/api/customers/import-excel", excelImportRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Real Estate CRM Backend is running!");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
