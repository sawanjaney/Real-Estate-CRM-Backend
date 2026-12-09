const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

// Import routes
const followUpRoutes = require("./routes/followUpRoutes");
const insideSalesRoutes = require("./routes/insideSalesRoutes");
const whatsappRoutes = require("./routes/whatsappRoutes");
const visitRoutes = require("./routes/visitRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/followups", followUpRoutes);
app.use("/api/inside-sales", insideSalesRoutes);
app.use("/api/whatsapp", whatsappRoutes);
app.use("/api/visits", visitRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Real Estate CRM Backend is running!");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});