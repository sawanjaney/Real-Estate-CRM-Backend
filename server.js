require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Member 1 - Authentication routes
const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);

// Member 1 - Employee routes
const employeeRoutes = require("./routes/employeeRoutes");
app.use("/api/employees", employeeRoutes);

// Member 2 - Customer routes
const customerRoutes = require("./routes/customerRoutes");
app.use("/api/customers", customerRoutes);

// Member 2 - Customer assignment routes
const customerAssignmentRoutes = require("./routes/customerAssignmentRoutes");
app.use("/api/customer-assignments", customerAssignmentRoutes);

// Member 2 - Customer interest routes
const customerInterestRoutes = require("./routes/customerInterestRoutes");
app.use("/api/customer-interest", customerInterestRoutes);

// Member 2 - Call history routes
const callHistoryRoutes = require("./routes/callHistoryRoutes");
app.use("/api/call-history", callHistoryRoutes);

// Member 2 - Excel customer import routes
const excelImportRoutes = require("./routes/excelImportRoutes");
app.use("/api/customers/import-excel", excelImportRoutes);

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