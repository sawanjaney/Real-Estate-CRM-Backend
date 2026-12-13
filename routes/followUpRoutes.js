const express = require("express");

const router = express.Router();

const {
    addFollowUp,
    getCustomerFollowUps
} = require("../controllers/followUpController");

// Add follow-up
router.post("/", addFollowUp);

// Get customer follow-up history
router.get("/:customerId", getCustomerFollowUps);

module.exports = router;