const Employee = require('../models/Employee');
const jwt = require('jsonwebtoken');
const asyncHandler = require('../middleware/async');
const ErrorResponse = require('../utils/errorResponse');
const bcrypt = require('bcryptjs');

// @desc    Register new employee
// @route   POST /api/auth/register
// @access  Public (initially)
exports.register = asyncHandler(async (req, res, next) => {
  const { name, email, password, role, assignedShowroom } = req.body;

  // Check if employee already exists
  const existingEmployee = await Employee.findOne({ email });
  if (existingEmployee) {
    return next(new ErrorResponse('Employee already exists with this email', 400));
  }

  // Create employee
  const employee = await Employee.create({
    name,
    email,
    password, // Will be hashed by pre-save middleware
    role: role || 'staff',
    assignedShowroom
  });

  // Generate JWT token
  const token = generateToken(employee._id, employee.role);

  res.status(201).json({
    success: true,
    token,
    data: {
      id: employee._id,
      name: employee.name,
      email: employee.email,
      role: employee.role,
      assignedShowroom: employee.assignedShowroom
    }
  });
});

// @desc    Login employee
// @route   POST /api/auth/login
// @access  Public
exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // Validate email & password
  if (!email || !password) {
    return next(new ErrorResponse('Please provide email and password', 400));
  }

  // Check for employee (include password field)
  const employee = await Employee.findOne({ email }).select('+password');
  if (!employee) {
    return next(new ErrorResponse('Invalid credentials', 401));
  }

  // Check if password matches
  const isMatch = await employee.comparePassword(password);
  if (!isMatch) {
    return next(new ErrorResponse('Invalid credentials', 401));
  }

  // Generate JWT token
  const token = generateToken(employee._id, employee.role);

  res.status(200).json({
    success: true,
    token,
    data: {
      id: employee._id,
      name: employee.name,
      email: employee.email,
      role: employee.role,
      assignedShowroom: employee.assignedShowroom
    }
  });
});

// @desc    Get current logged in employee
// @route   GET /api/auth/me
// @access  Private
exports.getMe = asyncHandler(async (req, res, next) => {
  const employee = await Employee.findById(req.user.id).select('-password');

  res.status(200).json({
    success: true,
    data: employee
  });
});

// Generate JWT token
const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );
};