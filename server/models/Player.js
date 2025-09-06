const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  age: {
    type: Number,
    required: true,
    min: 5,
    max: 18
  },
  ageGroup: {
    type: String,
    required: true,
    enum: ['U8', 'U10', 'U12', 'U14', 'U16', 'U18']
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  parentName: {
    type: String,
    required: true,
    trim: true
  },
  parentPhone: {
    type: String,
    required: true,
    trim: true
  },
  trainingPlan: {
    sessionsPerMonth: {
      type: Number,
      required: true,
      default: 12
    },
    complimentarySessions: {
      type: Number,
      default: 3,
      max: 3
    }
  },
  attendanceStats: {
    regularSessionsUsed: {
      type: Number,
      default: 0
    },
    complimentarySessionsUsed: {
      type: Number,
      default: 0
    },
    totalSessionsAttended: {
      type: Number,
      default: 0
    }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Player', playerSchema);
