const express = require('express');
const jwt = require('jsonwebtoken');
const Coach = require('../models/Coach');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/auth/login
// @desc    Login coach
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Please provide username and password' });
    }

    const coach = await Coach.findOne({ username });
    if (!coach) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await coach.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const payload = {
      id: coach._id,
      username: coach.username,
      ageGroup: coach.ageGroup
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '24h' });

    res.json({
      token,
      coach: {
        id: coach._id,
        username: coach.username,
        name: coach.name,
        ageGroup: coach.ageGroup,
        email: coach.email
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/auth/me
// @desc    Get current coach
// @access  Private
router.get('/me', auth, async (req, res) => {
  try {
    res.json({
      coach: {
        id: req.coach._id,
        username: req.coach.username,
        name: req.coach.name,
        ageGroup: req.coach.ageGroup,
        email: req.coach.email
      }
    });
  } catch (error) {
    console.error('Get coach error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
