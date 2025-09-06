const express = require('express');
const Player = require('../models/Player');
const Attendance = require('../models/Attendance');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/players
// @desc    Get all players in coach's age group
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const players = await Player.find({ 
      ageGroup: req.coach.ageGroup,
      isActive: true 
    }).sort({ name: 1 });

    res.json(players);
  } catch (error) {
    console.error('Get players error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/players/:id
// @desc    Get single player with attendance stats
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const player = await Player.findById(req.params.id);
    
    if (!player || player.ageGroup !== req.coach.ageGroup) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Get recent attendance history
    const recentAttendance = await Attendance.find({ player: req.params.id })
      .populate('session', 'date timeSlot')
      .sort({ markedAt: -1 })
      .limit(10);

    res.json({
      player,
      recentAttendance
    });
  } catch (error) {
    console.error('Get player error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/players
// @desc    Create a new player
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const playerData = {
      ...req.body,
      ageGroup: req.coach.ageGroup // Ensure player is assigned to coach's age group
    };

    const player = new Player(playerData);
    await player.save();

    res.status(201).json(player);
  } catch (error) {
    console.error('Create player error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/players/:id
// @desc    Update player
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const player = await Player.findById(req.params.id);
    
    if (!player || player.ageGroup !== req.coach.ageGroup) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Don't allow changing age group
    const updateData = { ...req.body };
    delete updateData.ageGroup;

    const updatedPlayer = await Player.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json(updatedPlayer);
  } catch (error) {
    console.error('Update player error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/players/stats/overview
// @desc    Get attendance overview for all players in age group
// @access  Private
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const players = await Player.find({ 
      ageGroup: req.coach.ageGroup,
      isActive: true 
    });

    const overview = players.map(player => ({
      id: player._id,
      name: player.name,
      ageGroup: player.ageGroup,
      regularSessionsUsed: player.attendanceStats.regularSessionsUsed,
      complimentarySessionsUsed: player.attendanceStats.complimentarySessionsUsed,
      totalSessionsAttended: player.attendanceStats.totalSessionsAttended,
      sessionsRemaining: player.trainingPlan.sessionsPerMonth - player.attendanceStats.regularSessionsUsed,
      complimentaryRemaining: player.trainingPlan.complimentarySessions - player.attendanceStats.complimentarySessionsUsed
    }));

    res.json(overview);
  } catch (error) {
    console.error('Get players stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
