const Employee = require('../models/Employee');

// Get all employees
exports.getEmployees = async (req, res) => {
  const employees = await Employee.find().select('-password'); // exclude passwords
  res.json(employees);
};
