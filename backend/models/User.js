const mongoose = require('mongoose');
const UserSchema = new mongoose.Schema({
  studentId: { type: String, unique: true, sparse: true },
  name: String,
  email: String,
  password: String,
  role: { type: String, enum: ['student','teacher'], required: true },
  year: Number,
  section: String,
  parentPhone: String
});
module.exports = mongoose.model('User', UserSchema);
