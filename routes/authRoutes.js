const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Employee = require('../models/Employee');
const dotenv = require('dotenv');
const { OAuth2Client } = require('google-auth-library'); // 👈 add this
dotenv.config();

const router = express.Router();

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// ================== GOOGLE LOGIN ==================
router.post('/google-login', async (req, res) => {
  try {
    const { token } = req.body;

    // Verify Google token
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID, // must match frontend client ID
    });

    const payload = ticket.getPayload(); // contains email, name, picture, email_verified, etc.

    if (!payload.email_verified) {
      return res.status(400).json({ message: 'Email not verified by Google' });
    }

    let employee = await Employee.findOne({ email: payload.email });

    if (!employee) {
      // If user doesn't exist, create one (optional behavior — depends on your logic)
      employee = await Employee.create({
        name: payload.name,
        email: payload.email.toLowerCase(),
        password: '', // No password since it's Google login
        role: 'employee', // default role
      });
    }

    // Generate your own JWT token for this user
    const appToken = jwt.sign(
      { _id: employee._id, role: employee.role },
      process.env.JWT_SECRET,
      { expiresIn: '6h' }
    );

    res.json({
      token: appToken,
      role: employee.role,
      name: employee.name,
    });

  } catch (err) {
    console.error('Google login error:', err);
    res.status(500).json({ message: 'Google login failed' });
  }
});

// ================== REGISTER EMPLOYEE (Admin only) ==================
router.post('/register', async (req, res) => {
  try {
    let { name, email, password, role, assignedShowroom } = req.body;

    email = email.trim().toLowerCase();
    password = password.trim();

    const existingUser = await Employee.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Employee already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newEmployee = new Employee({
      name,
       email: email.toLowerCase(),
      password, // 👈 fix here, must store hash
      role,
      assignedShowroom
    });

    await newEmployee.save();
    res.status(201).json({ message: 'Employee registered successfully' });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ================== LOGIN EMPLOYEE ==================
router.post('/login', async (req, res) => {
  try {
    let { email, password } = req.body;

    email = email.trim().toLowerCase();
    password = password.trim();

    const employee = await Employee.findOne({ email }).select('+password');
console.log('Postman email:', email);
console.log('Employee fetched:', employee);
console.log('Password entered:', password);
console.log('Stored hash:', employee ? employee.password : 'No employee found');

    if (!employee) {
      console.log('No employee found for email:', email);
      return res.status(400).json({ message: 'Invalid email' });
    }

    console.log('Entered password:', password);
    console.log('Stored hashed password:', employee.password);

    const isMatch = await bcrypt.compare(password, employee.password);

    console.log('bcrypt.compare result:', isMatch);

    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid password' });
    }

    const token = jwt.sign(
      { _id: employee._id, role: employee.role },
      process.env.JWT_SECRET,
      { expiresIn: '6h' }
    );

    res.status(200).json({
      token,
    id: employee._id,
      role: employee.role,
      name: employee.name,
      email: employee.email
    });

  } catch (err) {
    console.error('Login error details:', {
      email: req.body.email,
      error: err.message,
      stack: err.stack
    });
    res.status(500).json({ message: err.message });
  }
});


module.exports = router;
