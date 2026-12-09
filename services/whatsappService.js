const sendWhatsAppMessage = async (phoneNumber, message) => {
    try {
        const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
        const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
        const apiVersion = process.env.WHATSAPP_API_VERSION;

        if (!accessToken || !phoneNumberId || !apiVersion) {
            throw new Error("WhatsApp API credentials are missing");
        }

        const response = await fetch(
            `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`,
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${accessToken}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    messaging_product: "whatsapp",
                    recipient_type: "individual",
                    to: phoneNumber,
                    type: "text",
                    text: {
                        body: message
                    }
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.error?.message || "Failed to send WhatsApp message"
            );
        }

        return result;

    } catch (error) {
        throw error;
    }
};
const sendWhatsAppDocument = async (phoneNumber, documentUrl, fileName) => {
    try {
        const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
        const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
        const apiVersion = process.env.WHATSAPP_API_VERSION;

        if (!accessToken || !phoneNumberId || !apiVersion) {
            throw new Error("WhatsApp API credentials are missing");
        }

        const response = await fetch(
            `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`,
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${accessToken}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    messaging_product: "whatsapp",
                    recipient_type: "individual",
                    to: phoneNumber,
                    type: "document",
                    document: {
                        link: documentUrl,
                        filename: fileName
                    }
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.error?.message || "Document sharing failed"
            );
        }

        return result;

    } catch (error) {
        throw error;
    }
};

module.exports = {
    sendWhatsAppMessage,
    sendWhatsAppDocument
};