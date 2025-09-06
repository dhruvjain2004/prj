const express = require('express');
const Attendance = require('../models/Attendance');
const Player = require('../models/Player');
const Session = require('../models/Session');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/attendance
// @desc    Mark player attendance
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { sessionId, playerId, status, photo, notes } = req.body;

    // Verify session belongs to coach's age group
    const session = await Session.findById(sessionId);
    if (!session || session.ageGroup !== req.coach.ageGroup) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Verify player belongs to the same age group
    const player = await Player.findById(playerId);
    if (!player || player.ageGroup !== req.coach.ageGroup) {
      return res.status(403).json({ message: 'Player not found or access denied' });
    }

    // Check if attendance already exists
    let attendance = await Attendance.findOne({ session: sessionId, player: playerId });

    if (attendance) {
      // Update existing attendance
      attendance.status = status;
      attendance.photo = photo || attendance.photo;
      attendance.notes = notes || attendance.notes;
      attendance.markedBy = req.coach._id;
      attendance.markedAt = new Date();
    } else {
      // Create new attendance record
      attendance = new Attendance({
        session: sessionId,
        player: playerId,
        status,
        photo,
        notes,
        markedBy: req.coach._id
      });
    }

    await attendance.save();

    // Update player stats if status is present
    if (status === 'present-regular' || status === 'present-complimentary') {
      await updatePlayerStats(playerId, status);
    }

    await attendance.populate('player', 'name ageGroup');
    await attendance.populate('markedBy', 'name username');

    res.json(attendance);
  } catch (error) {
    console.error('Mark attendance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/attendance/player/:playerId
// @desc    Get player attendance history
// @access  Private
router.get('/player/:playerId', auth, async (req, res) => {
  try {
    const player = await Player.findById(req.params.playerId);
    if (!player || player.ageGroup !== req.coach.ageGroup) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const attendanceHistory = await Attendance.find({ player: req.params.playerId })
      .populate('session', 'date timeSlot')
      .populate('markedBy', 'name username')
      .sort({ markedAt: -1 })
      .limit(50);

    res.json({
      player: {
        id: player._id,
        name: player.name,
        ageGroup: player.ageGroup,
        attendanceStats: player.attendanceStats
      },
      attendanceHistory
    });
  } catch (error) {
    console.error('Get player attendance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/attendance/session/:sessionId
// @desc    Get all attendance for a session
// @access  Private
router.get('/session/:sessionId', auth, async (req, res) => {
  try {
    const session = await Session.findById(req.params.sessionId);
    if (!session || session.ageGroup !== req.coach.ageGroup) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const attendance = await Attendance.find({ session: req.params.sessionId })
      .populate('player', 'name ageGroup attendanceStats')
      .populate('markedBy', 'name username')
      .sort({ markedAt: -1 });

    res.json(attendance);
  } catch (error) {
    console.error('Get session attendance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function to update player stats
async function updatePlayerStats(playerId, status) {
  const player = await Player.findById(playerId);
  if (!player) return;

  if (status === 'present-regular') {
    player.attendanceStats.regularSessionsUsed += 1;
  } else if (status === 'present-complimentary') {
    player.attendanceStats.complimentarySessionsUsed += 1;
  }

  player.attendanceStats.totalSessionsAttended += 1;
  await player.save();
}

module.exports = router;
