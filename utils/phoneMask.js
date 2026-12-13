
const maskPhone = (phone) => {
  if (!phone) {
    return "";
  }

  const phoneString = String(phone);

  if (phoneString.length <= 4) {
    return phoneString;
  }

  const lastFourDigits = phoneString.slice(-4);

  const maskedPart = "*".repeat(phoneString.length - 4);

  return maskedPart + lastFourDigits;
};

module.exports = maskPhone;
