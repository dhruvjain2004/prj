const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  session: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Session',
    required: true
  },
  player: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Player',
    required: true
  },
  status: {
    type: String,
    required: true,
    enum: ['present-regular', 'present-complimentary', 'absent']
  },
  markedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Coach',
    required: true
  },
  photo: {
    type: String, // Base64 encoded image or file path
    default: null
  },
  notes: {
    type: String,
    trim: true
  },
  markedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for efficient queries
attendanceSchema.index({ session: 1, player: 1 }, { unique: true });
attendanceSchema.index({ player: 1, markedAt: -1 });

module.exports = mongoose.model('Attendance', attendanceSchema);
