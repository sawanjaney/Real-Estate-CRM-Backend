const express = require("express");

const router = express.Router();

const {
    getAssignedCustomers,
    getCustomerDetails,
    updateCustomerStatus,
    transferCustomer
} = require("../controllers/insideSalesController");

// View assigned customers
router.get("/customers", getAssignedCustomers);

// View customer details
router.get("/customers/:customerId", getCustomerDetails);

// Update customer status
router.put("/customers/:customerId/status", updateCustomerStatus);

// Transfer customer to Outside Sales
router.put("/customers/:customerId/transfer", transferCustomer);

module.exports = router;