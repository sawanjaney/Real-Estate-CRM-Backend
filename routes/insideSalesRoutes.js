const express = require("express");
const router = express.Router();

const {
    getAssignedCustomers,
    getCustomerDetails,
    updateCustomerStatus,
    transferCustomer
} = require("../controllers/insideSalesController");

// View customers assigned to an inside sales executive
router.get("/customers", getAssignedCustomers);

// View customer details
router.get("/customers/:customerId", getCustomerDetails);

// Update customer status
router.put("/customers/:customerId/status", updateCustomerStatus);

// Transfer customer to outside sales
router.put("/customers/:customerId/transfer", transferCustomer);

module.exports = router;