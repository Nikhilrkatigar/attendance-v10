const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Session = require('../models/Session');
const Attendance = require('../models/Attendance');

function toRad(x) {
  return x * Math.PI / 180;
}

function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6378137; // meters
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// ✅ Student profile - groups subjects case-insensitively
router.get('/profile', auth('student'), async (req, res) => {
  try {
    const student = req.user;

    // Find all ended sessions for student's year & section
    const sessions = await Session.find({
      year: student.year,
      section: student.section,
      ended: true,
    }).lean();

    // Normalize all subjects to lowercase for grouping
    const subjectsNormalized = [
      ...new Set(
        sessions.map(
          (s) => (s.subjectNormalized || (s.subject || '')).trim().toLowerCase()
        )
      ),
    ];

    const table = [];
    for (const subjNorm of subjectsNormalized) {
      const subjSessions = sessions.filter(
        (s) =>
          (s.subjectNormalized || (s.subject || '')).trim().toLowerCase() ===
          subjNorm
      );

      const totalClasses = subjSessions.length;

      // Count present regardless of subject case
      const presentCount = await Attendance.countDocuments({
        student: student._id,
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

      // Capitalize subject for cleaner display
      const displaySubject =
        subjNorm.charAt(0).toUpperCase() + subjNorm.slice(1);

      table.push({
        subject: displaySubject,
        classTaken: totalClasses,
        classPresent: presentCount,
        classAbsent: absentCount,
        percentage,
      });
    }

    res.json({
      studentId: student.studentId,
      name: student.name,
      attendance: table,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Error fetching profile',
      error: err.message,
    });
  }
});

// ✅ Scan endpoint (same logic but saves normalized subject)
router.post('/scan', auth('student'), async (req, res) => {
  try {
    const { sessionId, deviceId, lat, lng } = req.body;
    if (!sessionId || !deviceId)
      return res
        .status(400)
        .json({ message: 'sessionId and deviceId required' });

    const session = await Session.findOne({ sessionId });
    if (!session) return res.status(400).json({ message: 'Invalid session' });
    if (session.ended)
      return res.status(400).json({ message: 'Session already ended' });
    if (new Date() > new Date(session.expiresAt))
      return res.status(400).json({ message: 'QR expired' });

    const COL_LAT = Number(process.env.COLLEGE_LAT);
    const COL_LNG = Number(process.env.COLLEGE_LNG);
    const COL_RADIUS = Number(process.env.COLLEGE_RADIUS_METERS) || 200;
    const SKIP =
      String(process.env.SKIP_GEO_CHECK || 'false').toLowerCase() === 'true';

    const sLat = Number(lat);
    const sLng = Number(lng);
    console.log(
      'GEO DEBUG -> student:',
      { sLat, sLng },
      'college:',
      { COL_LAT, COL_LNG, COL_RADIUS },
      'skip_geo:',
      SKIP
    );

    if (!SKIP) {
      if (Number.isNaN(sLat) || Number.isNaN(sLng)) {
        return res
          .status(400)
          .json({ message: 'Geolocation required (invalid values)' });
      }
      if (!Number.isNaN(COL_LAT) && !Number.isNaN(COL_LNG)) {
        const distance = haversineMeters(COL_LAT, COL_LNG, sLat, sLng);
        console.log('GEO DEBUG -> distanceMeters:', distance);
        if (distance > COL_RADIUS) {
          return res.status(403).json({
            message: 'You are not within the allowed college area',
            distanceMeters: Math.round(distance),
            allowedMeters: COL_RADIUS,
          });
        }
      } else {
        console.warn(
          'College coordinates not set correctly; skipping distance check.'
        );
      }
    } else {
      console.log(
        'GEO DEBUG -> SKIP_GEO_CHECK enabled, skipping location verification'
      );
    }

    const sId = req.user.studentId;
    const map = session.deviceMap || {};
    if (map[sId] && map[sId] !== deviceId)
      return res.status(400).json({
        message:
          'Attendance already marked from another device for this session',
      });

    const already = await Attendance.findOne({
      student: req.user._id,
      session: session._id,
    });
    if (already)
      return res.status(200).json({ message: 'Attendance already recorded' });

    map[sId] = deviceId;
    session.deviceMap = map;
    await session.save();

    try {
      const attendance = new Attendance({
        student: req.user._id,
        studentId: req.user.studentId,
        subject: session.subject,
        subjectNormalized:
          session.subjectNormalized ||
          (session.subject || '').trim().toLowerCase(),
        year: session.year,
        section: session.section,
        session: session._id,
        timestamp: new Date(),
        present: true,
      });
      await attendance.save();
    } catch (err) {
      if (err.code === 11000) {
        console.log(
          'Duplicate attendance insert ignored for',
          req.user._id,
          session._id
        );
        return res.status(200).json({ message: 'Attendance already recorded' });
      }
      throw err;
    }

    res.json({ message: 'Attendance recorded' });
  } catch (err) {
    console.error('Scan error', err);
    res.status(500).json({ message: 'Error during scan', error: err.message });
  }
});

module.exports = router;
