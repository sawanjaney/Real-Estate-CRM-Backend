const ExcelJS = require("exceljs");
const Customer = require("../models/Customer");

// Import customers from Excel
const importCustomers = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload an Excel file"
      });
    }

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(req.file.buffer);

    const worksheet = workbook.worksheets[0];

    if (!worksheet) {
      return res.status(400).json({
        success: false,
        message: "Excel worksheet is empty"
      });
    }

    // Read Excel headers
    const headers = {};

    worksheet.getRow(1).eachCell((cell, columnNumber) => {
      headers[String(cell.text).trim().toLowerCase()] = columnNumber;
    });

    if (!headers.name || !headers.phone) {
      return res.status(400).json({
        success: false,
        message: "Excel must contain name and phone columns"
      });
    }

    const customers = [];
    const invalidRows = [];
    const duplicateRows = [];
    const seenPhones = new Set();

    // Read customer records
    for (let rowNumber = 2; rowNumber <= worksheet.rowCount; rowNumber++) {
      const row = worksheet.getRow(rowNumber);

      const getValue = (column) => {
        return headers[column]
          ? String(row.getCell(headers[column]).text || "").trim()
          : "";
      };

      const name = getValue("name");
      const phone = getValue("phone");
      const budgetValue = getValue("budget");

      if (!name || !phone) {
        invalidRows.push(rowNumber);
        continue;
      }

      // Validate budget before checking duplicates
      let budget;

      if (budgetValue) {
        budget = Number(budgetValue);

        if (!Number.isFinite(budget) || budget < 0) {
          invalidRows.push(rowNumber);
          continue;
        }
      }

      if (seenPhones.has(phone)) {
        duplicateRows.push(rowNumber);
        continue;
      }

      seenPhones.add(phone);

      const customer = {
        name,
        phone,
        email: getValue("email"),
        alternatePhone: getValue("alternatephone"),
        address: getValue("address"),
        propertyType: getValue("propertytype"),
        status: "New",
        createdBy: req.user.id
      };

      if (budgetValue) {
        customer.budget = budget;
      }

      customers.push({
        rowNumber,
        data: customer
      });
    }

    if (customers.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid customer records found",
        invalidRows,
        duplicateRows
      });
    }

    // Check existing phone numbers in database
    const phoneNumbers = customers.map(item => item.data.phone);

    const existingCustomers = await Customer.find({
      phone: { $in: phoneNumbers }
    }).select("phone");

    const existingPhones = new Set(
      existingCustomers.map(customer => customer.phone)
    );

    const newCustomers = [];

    customers.forEach(item => {
      if (existingPhones.has(item.data.phone)) {
        duplicateRows.push(item.rowNumber);
      } else {
        newCustomers.push(item.data);
      }
    });

    if (newCustomers.length === 0) {
      return res.status(400).json({
        success: false,
        message: "All valid customer records already exist",
        invalidRows,
        duplicateRows
      });
    }

    // Insert valid customer records
    const importedCustomers = await Customer.insertMany(newCustomers);

    return res.status(201).json({
      success: true,
      message: "Excel customers imported successfully",
      totalImported: importedCustomers.length,
      invalidRows,
      duplicateRows
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { importCustomers };
