
const User = require("../models/User");

// Get All Employees
const getAllEmployees = async (req, res) => {
    try {
        const employees = await User.find().select("-password");

        res.status(200).json({
            message: "Employees fetched successfully",
            employees
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get Single Employee
const getEmployeeById = async (req, res) => {
    try {
        const employee = await User.findById(req.params.id).select("-password");

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        res.status(200).json({
            message: "Employee fetched successfully",
            employee
        });
    } catch (error) {
        res.status(400).json({ message: "Invalid employee ID" });
    }
};

// Update Employee
const updateEmployee = async (req, res) => {
    try {
        const { name, email, phone, role } = req.body;

        const employee = await User.findById(req.params.id);

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        if (email && email.toLowerCase() !== employee.email) {
            const existingUser = await User.findOne({
                email: email.toLowerCase()
            });

            if (existingUser) {
                return res.status(409).json({
                    message: "Email already registered"
                });
            }
        }

        if (name !== undefined) employee.name = name;
        if (email !== undefined) employee.email = email;
        if (phone !== undefined) employee.phone = phone;
        if (role !== undefined) employee.role = role;

        await employee.save();

        res.status(200).json({
            message: "Employee updated successfully",
            employee: {
                id: employee._id,
                name: employee.name,
                email: employee.email,
                phone: employee.phone,
                role: employee.role
            }
        });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Delete Employee
const deleteEmployee = async (req, res) => {
    try {
        const employee = await User.findByIdAndDelete(req.params.id);

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        res.status(200).json({
            message: "Employee deleted successfully"
        });
    } catch (error) {
        res.status(400).json({ message: "Invalid employee ID" });
    }
};

module.exports = {
    getAllEmployees,
    getEmployeeById,
    updateEmployee,
    deleteEmployee
};
