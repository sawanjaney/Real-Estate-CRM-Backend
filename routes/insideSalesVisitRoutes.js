const express = require("express");

const router = express.Router();

const {
    scheduleVisit,
    getCustomerVisits
} = require("../controllers/visitController");

// Schedule a property visit
router.post("/schedule", scheduleVisit);

// View customer visit history
router.get("/customer/:customerId", getCustomerVisits);

module.exports = router;
