const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Teacher registration
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existing = await User.findOne({ $or: [{ email }, { name }], role: 'teacher' });
    if(existing) return res.status(400).json({ message: 'Teacher already exists' });
    const hashed = await bcrypt.hash(password, 10);
    const teacher = new User({ name, email, password: hashed, role: 'teacher' });
    await teacher.save();
    res.json({ message: 'Teacher registered' });
  } catch(err) {
    console.error(err);
    res.status(500).json({ message: 'Error registering teacher', error: err.message });
  }
});

// Student or Teacher signin (username + password)
router.post('/signin', async (req, res) => {
  const { username, password, role } = req.body;
  try {
    if(role === 'teacher') {
      const user = await User.findOne({ role: 'teacher', $or: [{ email: username }, { name: username }] });
      if(!user) return res.status(400).json({ message: 'Teacher not found' });
      const ok = await bcrypt.compare(password, user.password);
      if(!ok) return res.status(400).json({ message: 'Invalid credentials' });
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '12h' });
      return res.json({ token, user: { id: user._id, role: user.role, name: user.name } });
    } else {
      const user = await User.findOne({ studentId: username, role: 'student' });
      if(!user) return res.status(400).json({ message: 'Student not found' });
      const ok = await bcrypt.compare(password, user.password);
      if(!ok) return res.status(400).json({ message: 'Invalid credentials' });
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '12h' });
      return res.json({ token, user: { id: user._id, role: user.role, name: user.name, studentId: user.studentId } });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Signin error', error: err.message });
  }
});

module.exports = router;
