const express = require("express");

const router = express.Router();

const {
    sendMessage,
    shareDocument
} = require("../controllers/whatsappController");

router.post("/send", sendMessage);

router.post("/share-document", shareDocument);

module.exports = router;