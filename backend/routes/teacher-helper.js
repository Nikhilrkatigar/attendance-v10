const Session = require('../models/Session');
const User = require('../models/User');
const Attendance = require('../models/Attendance');

async function performEndSession(sessionId, auto = false) {
  const session = await Session.findOne({ sessionId });
  if (!session || session.ended) return { absentCount: 0 };
  session.ended = true;
  session.expiresAt = new Date();
  await session.save();

  const students = await User.find({
    role: 'student',
    year: session.year,
    section: session.section,
  });

  const presentDocs = await Attendance.find({ session: session._id });
  const presentStudentIds = presentDocs.map(d => d.student.toString());
  const absentStudents = students.filter(s => !presentStudentIds.includes(s._id.toString()));

  // Upsert absent attendance entries (present: false)
  for (const s of absentStudents) {
    try {
      await Attendance.updateOne(
        { student: s._id, session: session._id },
        {
          $setOnInsert: {
            student: s._id,
            studentId: s.studentId,
            subject: session.subject,
            year: session.year,
            section: session.section,
            session: session._id,
            timestamp: new Date(),
            present: false,
          },
        },
        { upsert: true }
      );
    } catch (e) {
      console.error('Upsert absent error', e.message);
    }
  }

  // Twilio optional notifications
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_PHONE_NUMBER;
  let twilioClient = null;
  if (sid && token && from) {
    const twilio = require('twilio');
    twilioClient = twilio(sid, token);
  }

  for (const s of absentStudents) {
    const msg = `Your child ${s.name} (${s.studentId}) was absent for ${session.subject} class.`;
    console.log(auto ? '[AUTO]' : '[MANUAL]', 'Absent notification:', s.parentPhone, msg);
    if (twilioClient && s.parentPhone && s.parentPhone.startsWith('+')) {
      try {
        await twilioClient.messages.create({ body: msg, from, to: s.parentPhone });
      } catch (e) {
        console.error('SMS send error:', e.message);
      }
    }
  }

  console.log(`[${auto ? 'AUTO' : 'MANUAL'}] Session ${session.subject} ended. ${absentStudents.length} absent marked.`);
  return { absentCount: absentStudents.length };
}

module.exports = { performEndSession };
