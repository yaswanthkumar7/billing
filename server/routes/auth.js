const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const auth = require('../middleware/auth');
const { db } = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'accounts_billing_secret_key_123';

// @route   POST /api/auth/register
// @desc    Register a new merchant user
router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    // Check if user already exists
    const existingUser = await db.User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const newUser = await db.User.create({
      username,
      email,
      password: hashedPassword,
      companyName: '',
      address: '',
      phone: '',
      upiId: '',
      upiName: ''
    });

    // Sign JWT
    const token = jwt.sign({ id: newUser._id }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      token,
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email
      }
    });
  } catch (error) {
    console.error('Registration error:', error.message);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate user and get token
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const user = await db.User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        companyName: user.companyName,
        upiId: user.upiId,
        upiName: user.upiName
      }
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user profile
router.get('/me', auth, async (req, res) => {
  try {
    const user = await db.User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    // Safely convert Mongoose doc and strip password
    const userObj = user.toObject ? user.toObject() : { ...user };
    delete userObj.password;
    res.json(userObj);
  } catch (error) {
    console.error('Profile fetch error:', error.message);
    res.status(500).json({ message: 'Server error retrieving profile' });
  }
});

// @route   PUT /api/auth/settings
// @desc    Update merchant company and UPI settings
router.put('/settings', auth, async (req, res) => {
  const { username, companyName, address, phone, upiId, upiName, gstNumber, currency } = req.body;

  try {
    const updateData = { companyName, address, phone, upiId, upiName };
    if (username && username.trim()) updateData.username = username.trim();
    if (gstNumber !== undefined) updateData.gstNumber = gstNumber;
    if (currency !== undefined) updateData.currency = currency;

    const updatedUser = await db.User.findByIdAndUpdate(
      req.user.id,
      updateData,
      { new: true }
    );

    const userObj = updatedUser.toObject ? updatedUser.toObject() : { ...updatedUser._doc };
    delete userObj.password;
    res.json(userObj);
  } catch (error) {
    console.error('Settings update error:', error.message);
    res.status(500).json({ message: 'Server error updating settings' });
  }
});

// @route   PUT /api/auth/change-password
// @desc    Change account password
router.put('/change-password', auth, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: 'Both current and new passwords are required' });
  }
  try {
    const user = await db.User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Current password is incorrect' });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();
    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Change password error:', error.message);
    res.status(500).json({ message: 'Server error changing password' });
  }
});

module.exports = router;

