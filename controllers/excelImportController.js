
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

    // Read column headings from the first row
    const headers = {};

    worksheet.getRow(1).eachCell((cell, columnNumber) => {
      headers[String(cell.text).trim().toLowerCase()] = columnNumber;
    });

    // Required columns
    if (!headers.name || !headers.phone) {
      return res.status(400).json({
        success: false,
        message: "Excel must contain name and phone columns"
      });
    }

    const customers = [];
    const invalidRows = [];

    // Read customer details
    for (let rowNumber = 2; rowNumber <= worksheet.rowCount; rowNumber++) {
      const row = worksheet.getRow(rowNumber);

      const getValue = (column) => {
        return column
          ? String(row.getCell(headers[column]).text || "").trim()
          : "";
      };

      const name = getValue("name");
      const phone = getValue("phone");

      if (!name || !phone) {
        invalidRows.push(rowNumber);
        continue;
      }

      const budgetValue = getValue("budget");

      const customer = {
        name,
        phone,
        email: getValue("email"),
        alternatePhone: getValue("alternatephone"),
        address: getValue("address"),
        propertyType: getValue("propertytype"),
        status: "New"
      };

      if (budgetValue) {
        const budget = Number(budgetValue);

        if (!Number.isFinite(budget) || budget < 0) {
          invalidRows.push(rowNumber);
          continue;
        }

        customer.budget = budget;
      }

      customers.push(customer);
    }

    if (customers.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid customer records found",
        invalidRows
      });
    }

    const importedCustomers = await Customer.insertMany(customers);

    res.status(201).json({
      success: true,
      message: "Excel customers imported successfully",
      totalImported: importedCustomers.length,
      invalidRows
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { importCustomers };
