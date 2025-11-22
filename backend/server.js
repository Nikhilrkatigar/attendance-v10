require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const teacherRoutes = require('./routes/teacher');
const studentRoutes = require('./routes/student');
const app = express();

app.use(cors());
app.use(express.json());
app.set('trust proxy', true);

app.use('/api/auth', authRoutes);
app.use('/api/teacher', teacherRoutes);
app.use('/api/student', studentRoutes);

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(async () => {
    console.log('MongoDB connected');

    // --- AUTO NORMALIZER: Fix old sessions/attendances missing subjectNormalized ---
    try {
      const Session = require('./models/Session');
      const Attendance = require('./models/Attendance');

      const fixSessions = await Session.updateMany(
        {
          $or: [
            { subjectNormalized: { $exists: false } },
            { subjectNormalized: '' },
          ],
        },
        [{ $set: { subjectNormalized: { $toLower: '$subject' } } }]
      );

      const fixAttendance = await Attendance.updateMany(
        {
          $or: [
            { subjectNormalized: { $exists: false } },
            { subjectNormalized: '' },
          ],
        },
        [{ $set: { subjectNormalized: { $toLower: '$subject' } } }]
      );

      console.log(
        `[NORMALIZER] Fixed ${
          fixSessions.modifiedCount || 0
        } sessions and ${fixAttendance.modifiedCount || 0} attendance records.`
      );
    } catch (err) {
      console.error('[NORMALIZER] Error:', err.message);
    }
    // -------------------------------------------------------------------------------

    // On startup, auto-end any expired sessions that were missed
    const Session = require('./models/Session');
    const { performEndSession } = require('./routes/teacher-helper');
    const expired = await Session.find({
      ended: false,
      expiresAt: { $lt: new Date() },
    });
    for (const s of expired) {
      console.log('[RECOVERY] Ending missed session', s.sessionId);
      try {
        await performEndSession(s.sessionId, true);
      } catch (e) {
        console.error('Recovery end error', e.message);
      }
    }

    app.listen(PORT, '0.0.0.0', () =>
      console.log('Server running on port', PORT)
    );
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
  });
