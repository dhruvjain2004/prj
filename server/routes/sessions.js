const express = require('express');
const Session = require('../models/Session');
const Player = require('../models/Player');
const Attendance = require('../models/Attendance');
const auth = require('../middleware/auth');
const moment = require('moment');

const router = express.Router();

// @route   GET /api/sessions/today
// @desc    Get today's sessions for coach's age group
// @access  Private
router.get('/today', auth, async (req, res) => {
  try {
    const today = moment().startOf('day').toDate();
    const tomorrow = moment().add(1, 'day').startOf('day').toDate();

    const sessions = await Session.find({
      date: { $gte: today, $lt: tomorrow },
      ageGroup: req.coach.ageGroup
    }).populate('coach', 'name username');

    res.json(sessions);
  } catch (error) {
    console.error('Get today sessions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/sessions
// @desc    Create a new session
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { date, timeSlot, notes } = req.body;

    const session = new Session({
      date: new Date(date),
      timeSlot,
      ageGroup: req.coach.ageGroup,
      coach: req.coach._id,
      notes
    });

    await session.save();
    await session.populate('coach', 'name username');

    res.status(201).json(session);
  } catch (error) {
    console.error('Create session error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/sessions/:id/players
// @desc    Get players for a session with attendance status
// @access  Private
router.get('/:id/players', auth, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    if (session.ageGroup !== req.coach.ageGroup) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const players = await Player.find({ 
      ageGroup: session.ageGroup,
      isActive: true 
    });

    const attendanceRecords = await Attendance.find({ session: session._id });
    const attendanceMap = new Map();
    attendanceRecords.forEach(record => {
      attendanceMap.set(record.player.toString(), record);
    });

    const playersWithAttendance = players.map(player => ({
      ...player.toObject(),
      attendance: attendanceMap.get(player._id.toString()) || null
    }));

    res.json({
      session,
      players: playersWithAttendance
    });
  } catch (error) {
    console.error('Get session players error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/sessions/:id/status
// @desc    Update session status
// @access  Private
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    if (session.ageGroup !== req.coach.ageGroup) {
      return res.status(403).json({ message: 'Access denied' });
    }

    session.status = status;
    await session.save();

    res.json(session);
  } catch (error) {
    console.error('Update session status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
