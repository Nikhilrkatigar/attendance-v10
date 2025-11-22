const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const auth = require('../middleware/auth');
const Session = require('../models/Session');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const bcrypt = require('bcryptjs');
const { performEndSession } = require('./teacher-helper');

const scheduled = {}; // sessionId -> timeout

// ✅ ADD STUDENT (case-insensitive, unique, uppercase enforced)
router.post('/add-student', auth('teacher'), async (req, res) => {
  try {
    let { studentId, name, password, year, section, parentPhone } = req.body;

    if (!studentId || !password || !name) {
      return res.status(400).json({ message: 'Missing fields' });
    }

    studentId = studentId.trim().toUpperCase();

    if (studentId.length !== 12) {
      return res.status(400).json({
        message: 'Student ID must be exactly 12 characters (e.g., U02CG23S0087)',
      });
    }

    // Case-insensitive unique check
    const existing = await User.findOne({
      role: 'student',
      studentId: { $regex: new RegExp(`^${studentId}$`, 'i') },
    });
    if (existing) {
      return res.status(400).json({ message: 'Student already exists' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = new User({
      studentId,
      name,
      password: hashed,
      role: 'student',
      year,
      section,
      parentPhone,
    });
    await user.save();
    res.json({
      message: 'Student created successfully',
      user: { studentId: user.studentId, name: user.name },
    });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: 'Error creating student', error: err.message });
  }
});

// ✅ HOST QR (stores normalized subject)
router.post('/host-qr', auth('teacher'), async (req, res) => {
  try {
    let { subject, year, section, semester, durationMinutes } = req.body;
    if (!subject) return res.status(400).json({ message: 'Subject required' });

    const subjectNormalized = subject.trim().toLowerCase();
    const durationSeconds = Number(durationMinutes) * 60;
    const sessionId = uuidv4();
    const expiresAt = new Date(Date.now() + durationSeconds * 1000);

    const session = new Session({
      subject,
      subjectNormalized,
      year,
      section,
      semester,
      hostTeacher: req.user._id,
      sessionId,
      durationSeconds,
      expiresAt,
    });
    await session.save();

    // schedule auto end
    if (scheduled[sessionId]) {
      clearTimeout(scheduled[sessionId]);
    }
    scheduled[sessionId] = setTimeout(() => {
      performEndSession(sessionId, true).catch((e) => console.error(e));
    }, durationSeconds * 1000);

    res.json({ sessionId, expiresAt, durationSeconds });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: 'Error creating session', error: err.message });
  }
});

// ✅ END SESSION
router.post('/end-session', auth('teacher'), async (req, res) => {
  try {
    const { sessionId } = req.body;
    const result = await performEndSession(sessionId, false);
    if (scheduled[sessionId]) {
      clearTimeout(scheduled[sessionId]);
      delete scheduled[sessionId];
    }
    res.json({
      message: 'Session ended and absent notifications processed',
      ...result,
    });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: 'Error ending session', error: err.message });
  }
});

// ✅ LIST STUDENTS (case-insensitive subjects)
router.get('/list-students', auth('teacher'), async (req, res) => {
  try {
    const { year, section, subject } = req.query;
    const students = await User.find({
      role: 'student',
      year: Number(year),
      section,
    });

    const subjFilter =
      subject && String(subject).trim() !== ''
        ? String(subject).trim().toLowerCase()
        : null;

    if (subjFilter) {
      const results = await Promise.all(
        students.map(async (s) => {
          const totalClasses = await Session.countDocuments({
            year: Number(year),
            section,
            subjectNormalized: subjFilter,
          });
          const presentCount = await Attendance.countDocuments({
            student: s._id,
            $expr: {
              $eq: [{ $toLower: '$subjectNormalized' }, subjFilter],
            },
            present: true,
          });
          const absentCount = totalClasses - presentCount;
          const percentage =
            totalClasses === 0
              ? 0
              : Math.round((presentCount / totalClasses) * 100);
          return {
            studentId: s.studentId,
            name: s.name,
            year: s.year,
            section: s.section,
            subject:
              subjFilter.charAt(0).toUpperCase() + subjFilter.slice(1),
            classesPresent: presentCount,
            classesAbsent: absentCount,
            percentage,
            parentPhone: s.parentPhone,
          };
        })
      );
      return res.json(results);
    }

    // No subject filter → aggregate by normalized subjects
    const allSessions = await Session.find({
      year: Number(year),
      section,
    }).lean();

    const subjectsNormalized = [
      ...new Set(
        allSessions.map(
          (s) =>
            (s.subjectNormalized || (s.subject || '')).trim().toLowerCase()
        )
      ),
    ];

    const rows = [];

    for (const subjNorm of subjectsNormalized) {
      const totalClasses = await Session.countDocuments({
        year: Number(year),
        section,
        subjectNormalized: subjNorm,
      });

      for (const s of students) {
        const presentCount = await Attendance.countDocuments({
          student: s._id,
          $expr: {
            $eq: [{ $toLower: '$subjectNormalized' }, subjNorm],
          },
          present: true,
        });
        const absentCount = totalClasses - presentCount;
        const percentage =
          totalClasses === 0
            ? 0
            : Math.round((presentCount / totalClasses) * 100);

        const displaySubject =
          subjNorm.charAt(0).toUpperCase() + subjNorm.slice(1);

        rows.push({
          studentId: s.studentId,
          name: s.name,
          year: s.year,
          section: s.section,
          subject: displaySubject,
          classesPresent: presentCount,
          classesAbsent: absentCount,
          percentage,
          parentPhone: s.parentPhone,
        });
      }
    }

    // Include students who have no attendance → subject: N/A
    const attendedIds = new Set(
      (await Attendance.find({ year: Number(year), section })).map((a) =>
        a.student.toString()
      )
    );
    students.forEach((s) => {
      if (!attendedIds.has(s._id.toString())) {
        rows.push({
          studentId: s.studentId,
          name: s.name,
          year: s.year,
          section: s.section,
          subject: 'N/A',
          classesPresent: 0,
          classesAbsent: 0,
          percentage: 0,
          parentPhone: s.parentPhone,
        });
      }
    });

    res.json(rows);
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: 'Error fetching students', error: err.message });
  }
});

module.exports = router;
