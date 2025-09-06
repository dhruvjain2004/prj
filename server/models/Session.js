const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true
  },
  timeSlot: {
    type: String,
    required: true,
    enum: ['morning', 'evening']
  },
  ageGroup: {
    type: String,
    required: true,
    enum: ['U8', 'U10', 'U12', 'U14', 'U16', 'U18']
  },
  coach: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Coach',
    required: true
  },
  status: {
    type: String,
    enum: ['scheduled', 'in-progress', 'completed', 'cancelled'],
    default: 'scheduled'
  },
  notes: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
sessionSchema.index({ date: 1, timeSlot: 1, ageGroup: 1 });

module.exports = mongoose.model('Session', sessionSchema);
