const mongoose = require('mongoose');
const AttendanceSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  studentId: String,
  subject: String,
  year: Number,
  section: String,
  session: { type: mongoose.Schema.Types.ObjectId, ref: 'Session' },
  timestamp: Date,
  present: Boolean
});
AttendanceSchema.index({ student: 1, session: 1 }, { unique: true });
module.exports = mongoose.model('Attendance', AttendanceSchema);
