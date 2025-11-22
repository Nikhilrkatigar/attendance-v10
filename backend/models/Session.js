const mongoose = require('mongoose');
const SessionSchema = new mongoose.Schema({
  subject: String,
  year: Number,
  section: String,
  semester: Number,
  hostTeacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  sessionId: { type: String, unique: true },
  durationSeconds: Number,
  expiresAt: Date,
  ended: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  deviceMap: { type: Object, default: {} }
});
module.exports = mongoose.model('Session', SessionSchema);
