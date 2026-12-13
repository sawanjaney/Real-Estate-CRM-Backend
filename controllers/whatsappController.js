const {
    sendWhatsAppMessage,
    sendWhatsAppDocument
} = require("../services/whatsappService");

// Send text message
const sendMessage = async (req, res) => {
    try {
        const { phoneNumber, message } = req.body;

        if (!phoneNumber || !message) {
            return res.status(400).json({
                success: false,
                message: "Phone number and message are required"
            });
        }

        const result = await sendWhatsAppMessage(phoneNumber, message);

        res.status(200).json({
            success: true,
            message: "WhatsApp message sent successfully",
            data: result
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Share property document
const shareDocument = async (req, res) => {
    try {
        const { phoneNumber, documentUrl, fileName } = req.body;

        if (!phoneNumber || !documentUrl || !fileName) {
            return res.status(400).json({
                success: false,
                message: "Phone number, document URL and filename are required"
            });
        }

        const result = await sendWhatsAppDocument(
            phoneNumber,
            documentUrl,
            fileName
        );

        res.status(200).json({
            success: true,
            message: "Property document shared successfully",
            data: result
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    sendMessage,
    shareDocument
};