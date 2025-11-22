import React, { useState, useEffect, useRef } from 'react';
import API from '../services/api';
import QRCode from 'qrcode.react';
import { useNavigate } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import { LogOut, Home, Users, Clock } from 'lucide-react';

export default function HostQR() {
  const [subject, setSubject] = useState('');
  const [year, setYear] = useState('');
  const [section, setSection] = useState('');
  const [semester, setSemester] = useState('');
  const [duration, setDuration] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [expiresAt, setExpiresAt] = useState(null);
  const [remaining, setRemaining] = useState(0);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    if (saved !== null) return saved === 'true';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const timerRef = useRef(null);
  const nav = useNavigate();

  useEffect(() => {
    localStorage.setItem('darkMode', darkMode);
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    document.documentElement.style.margin = '0';
    document.documentElement.style.padding = '0';
  }, [darkMode]);

  const logout = () => {
    localStorage.removeItem('token');
    window.location.href = '/';
  };

  useEffect(() => {
    if (!expiresAt) {
      setRemaining(0);
      clearInterval(timerRef.current);
      return;
    }

    const update = () => {
      const diff = new Date(expiresAt) - new Date();
      setRemaining(Math.max(0, Math.floor(diff / 1000)));

      if (diff <= 0) {
        clearInterval(timerRef.current);
        API.post('/teacher/end-session', { sessionId })
          .then((res) => {
            alert(
              'Session expired and processed: ' +
                (res.data.absentCount || 0) +
                ' absent'
            );
            setSessionId('');
            setExpiresAt(null);
          })
          .catch((e) => {
            console.error(e);
            alert('Auto end-session error');
            setSessionId('');
            setExpiresAt(null);
          });
      }
    };

    update();
    timerRef.current = setInterval(update, 1000);
    return () => clearInterval(timerRef.current);
  }, [expiresAt, sessionId]);

  const host = async () => {
    try {
      const res = await API.post('/teacher/host-qr', {
        subject,
        year,
        section,
        semester,
        durationMinutes: duration,
      });
      setSessionId(res.data.sessionId);
      setExpiresAt(res.data.expiresAt);
      alert('Hosted session: ' + res.data.sessionId);
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const endSession = async () => {
    try {
      const res = await API.post('/teacher/end-session', { sessionId });
      alert(
        res.data.message + ' | Absent count: ' + (res.data.absentCount || 0)
      );
      setSessionId('');
      setExpiresAt(null);
    } catch (err) {
      alert('Error ending session');
    }
  };

  const formatTime = (s) => {
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  };

  return (
    <StyledWrapper $darkMode={darkMode}>
      <div className="action-icons">
        <div className="action-icon" onClick={() => nav('/teacher/dashboard')} title="Dashboard">
          <Home className="icon" size={24} />
        </div>
        <div className="action-icon" onClick={() => nav('/teacher/list-students')} title="List Students">
          <Users className="icon" size={24} />
        </div>
      </div>

      <button className="theme-toggle" onClick={() => setDarkMode(!darkMode)}>
        {darkMode ? '☀️' : '🌙'}
      </button>

      <div className="content">
        <div className="form">
          <h2 className="heading">QR Code Session</h2>

          {!sessionId && (
            <>
              <p className="subheading">Create New Session</p>
              
              <input
                className="input"
                placeholder="Subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />

              <select 
                className="select"
                value={year} 
                onChange={(e) => setYear(e.target.value)}
              >
                <option value="" disabled hidden>Select Year</option>
                <option>1</option>
                <option>2</option>
                <option>3</option>
              </select>

              <select 
                className="select"
                value={section} 
                onChange={(e) => setSection(e.target.value)}
              >
                <option value="" disabled hidden>Select Section</option>
                <option>A</option>
                <option>B</option>
                <option>C</option>
              </select>

              <select 
                className="select"
                value={semester} 
                onChange={(e) => setSemester(e.target.value)}
              >
                <option value="" disabled hidden>Select Semester</option>
                {[1, 2, 3, 4, 5, 6].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>

              <input
                className="input"
                placeholder="Duration (minutes)"
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />

              <button className="btn host-btn" onClick={host}>
                Generate QR Code
              </button>
            </>
          )}

          {sessionId && (
            <>
              <p className="subheading">Active Session</p>
              
              <div className="qr-container">
                <div className="qr-wrapper">
                  <QRCode value={sessionId} size={220} level="H" />
                </div>
                <div className="success-badge">✓</div>
              </div>

              <p className="manual-text">Or enter code manually:</p>
              <input
                className="session-code"
                value={sessionId}
                readOnly
              />

              <div className="timer-display">
                <Clock size={20} className="timer-icon" />
                <div className="timer-info">
                  <p className="timer-label">Time Remaining</p>
                  <p className={`timer-value ${remaining < 60 ? 'warning' : ''}`}>
                    {formatTime(remaining)}
                  </p>
                </div>
              </div>

              <p className="expires-text">
                Expires at: {new Date(expiresAt).toLocaleString()}
              </p>

              <button className="btn end-btn" onClick={endSession}>
                End Session
              </button>
            </>
          )}

          <button className="btn logout-btn" onClick={logout}>
            <LogOut className="logout-icon" size={20} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </StyledWrapper>
  );
}

const rotate = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

const pulse = keyframes`
  0% { transform: scale(1); opacity: 0.8; }
  50% { transform: scale(1.15); opacity: 1; }
  100% { transform: scale(1); opacity: 0.8; }
`;

const qrPulse = keyframes`
  0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(102, 126, 234, 0.7); }
  50% { transform: scale(1.02); box-shadow: 0 0 20px 10px rgba(102, 126, 234, 0); }
`;

const StyledWrapper = styled.div`
  min-height: 100vh;
  width: 100vw;
  background: ${(props) => (props.$darkMode ? '#0a0a0a' : '#f5f5f5')};
 
  justify-content: center;
  align-items: center;
  padding: 2em;
  transition: background 0.3s ease;
  position: relative;
  margin: 0;
  overflow-x: hidden;

  .action-icons {
    position: fixed;
    top: 20px;
    left: 20px;
    display: flex;
    gap: 15px;
    z-index: 1000;
  }

  .action-icon {
    background: ${(props) => (props.$darkMode ? '#1a1a1a' : '#ffffff')};
    border-radius: 50%;
    padding: 12px;
    box-shadow: ${(props) =>
      props.$darkMode
        ? '0 4px 10px rgba(0, 0, 0, 0.7)'
        : '0 4px 10px rgba(0, 0, 0, 0.2)'};
    animation: ${pulse} 2s infinite ease-in-out;
    cursor: pointer;
    transition: transform 0.3s ease;
  }

  .icon {
    color: ${(props) => (props.$darkMode ? '#4ea8de' : '#1565c0')};
  }

  .action-icon:hover {
    transform: scale(1.1) rotate(8deg);
  }

  .theme-toggle {
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${(props) => (props.$darkMode ? '#2d2d2d' : '#ffffff')};
    border: 1px solid ${(props) => (props.$darkMode ? '#444' : '#ddd')};
    border-radius: 50%;
    width: 50px;
    height: 50px;
    font-size: 1.5em;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: ${(props) =>
      props.$darkMode
        ? '0 4px 6px rgba(0, 0, 0, 0.5)'
        : '0 2px 4px rgba(0, 0, 0, 0.1)'};
    z-index: 1000;
  }

  .theme-toggle:hover {
    transform: scale(1.1);
    box-shadow: ${(props) =>
      props.$darkMode
        ? '0 6px 12px rgba(0, 0, 0, 0.7)'
        : '0 4px 8px rgba(0, 0, 0, 0.2)'};
  }

  .content {
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .form {
    display: flex;
    flex-direction: column;
    background-color: ${(props) => (props.$darkMode ? '#1a1a1a' : '#ffffff')};
    padding: 2.5em;
    border-radius: 25px;
    transition: all 0.4s ease-in-out;
    box-shadow: ${(props) =>
      props.$darkMode
        ? 'rgba(0, 0, 0, 0.7) 1px 2px 8px'
        : 'rgba(0, 0, 0, 0.4) 1px 2px 2px'};
    width: 90%;
    max-width: 450px;
    border: 1px solid ${(props) => (props.$darkMode ? '#1a1a1a' : 'transparent')};
  }

  .form:hover {
    transform: translateX(-0.3em) translateY(-0.3em);
    border: 1px solid ${(props) => (props.$darkMode ? '#2d2d2d' : '#171717')};
    box-shadow: ${(props) =>
      props.$darkMode
        ? '8px 8px 0px #0a0a0a'
        : '8px 8px 0px #666666'};
  }

  .heading {
    color: ${(props) => (props.$darkMode ? '#e0e0e0' : '#000000')};
    text-align: center;
    font-weight: bold;
    font-size: 1.8em;
    margin-bottom: 0.3em;
  }

  .subheading {
    color: ${(props) => (props.$darkMode ? '#b0b0b0' : '#666666')};
    text-align: center;
    font-size: 1.1em;
    margin-bottom: 1.5em;
    font-weight: 500;
  }

  .input, .select {
    width: 100%;
    padding: 12px 15px;
    margin-bottom: 15px;
    border: 1px solid ${(props) => (props.$darkMode ? '#444' : '#ddd')};
    border-radius: 10px;
    font-size: 14px;
    background: ${(props) => (props.$darkMode ? '#0a0a0a' : '#f9f9f9')};
    color: ${(props) => (props.$darkMode ? '#e0e0e0' : '#000000')};
    box-sizing: border-box;
    outline: none;
    transition: all 0.3s ease;
  }

  .select {
    cursor: pointer;
    color: ${(props) => (props.$darkMode ? '#999999' : '#666666')};
  }

  .select option {
    background: ${(props) => (props.$darkMode ? '#0a0a0a' : '#ffffff')};
    color: ${(props) => (props.$darkMode ? '#e0e0e0' : '#000000')};
  }

  .select:focus, .input:focus {
    border-color: ${(props) => (props.$darkMode ? '#4ea8de' : '#1565c0')};
    background: ${(props) => (props.$darkMode ? '#1a1a1a' : '#ffffff')};
    box-shadow: ${(props) =>
      props.$darkMode
        ? '0 0 0 3px rgba(78, 168, 222, 0.1)'
        : '0 0 0 3px rgba(21, 101, 192, 0.1)'};
  }

  .input::placeholder {
    color: ${(props) => (props.$darkMode ? '#666666' : '#999999')};
  }

  .qr-container {
    position: relative;
    display: flex;
    justify-content: center;
    margin: 2em 0 1.5em;
  }

  .qr-wrapper {
    background: linear-gradient(135deg, ${(props) => (props.$darkMode ? '#2a4a7f' : '#667eea')} 0%, ${(props) => (props.$darkMode ? '#1e3a5f' : '#764ba2')} 100%);
    padding: 25px;
    border-radius: 20px;
    box-shadow: ${(props) =>
      props.$darkMode
        ? '0 8px 32px rgba(0, 0, 0, 0.7)'
        : '0 8px 32px rgba(102, 126, 234, 0.4)'};
    animation: ${qrPulse} 3s infinite;
  }

  .qr-wrapper canvas {
    display: block;
    border-radius: 12px;
    background: #ffffff;
    padding: 10px;
  }

  .success-badge {
    position: absolute;
    top: -10px;
    right: -10px;
    width: 40px;
    height: 40px;
    background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 12px rgba(76, 175, 80, 0.5);
    font-size: 20px;
    color: #ffffff;
    font-weight: bold;
  }

  .manual-text {
    text-align: center;
    font-size: 13px;
    color: ${(props) => (props.$darkMode ? '#999999' : '#666666')};
    margin-bottom: 10px;
  }

  .session-code {
    width: 100%;
    padding: 14px;
    font-size: 16px;
    text-align: center;
    letter-spacing: 2px;
    background: ${(props) => (props.$darkMode ? '#0a0a0a' : '#f9f9f9')};
    border: 2px solid ${(props) => (props.$darkMode ? '#4ea8de' : '#667eea')};
    border-radius: 10px;
    margin-bottom: 20px;
    color: ${(props) => (props.$darkMode ? '#4ea8de' : '#667eea')};
    font-weight: 600;
    box-sizing: border-box;
    box-shadow: ${(props) =>
      props.$darkMode
        ? '0 4px 15px rgba(78, 168, 222, 0.2)'
        : '0 4px 15px rgba(102, 126, 234, 0.2)'};
  }

  .timer-display {
    display: flex;
    align-items: center;
    gap: 15px;
    background: ${(props) => (props.$darkMode ? '#0a0a0a' : '#f9f9f9')};
    padding: 15px 20px;
    border-radius: 12px;
    margin-bottom: 15px;
    border: 1px solid ${(props) => (props.$darkMode ? '#2d2d2d' : '#e0e0e0')};
  }

  .timer-icon {
    color: ${(props) => (props.$darkMode ? '#4ea8de' : '#1565c0')};
    flex-shrink: 0;
  }

  .timer-info {
    flex: 1;
  }

  .timer-label {
    font-size: 12px;
    color: ${(props) => (props.$darkMode ? '#999999' : '#666666')};
    margin: 0 0 5px 0;
  }

  .timer-value {
    font-size: 24px;
    font-weight: 700;
    color: ${(props) => (props.$darkMode ? '#4CAF50' : '#2e7d32')};
    margin: 0;
    font-family: 'Courier New', monospace;
  }

  .timer-value.warning {
    color: ${(props) => (props.$darkMode ? '#ff6b6b' : '#d32f2f')};
  }

  .expires-text {
    text-align: center;
    font-size: 12px;
    color: ${(props) => (props.$darkMode ? '#666666' : '#999999')};
    margin-bottom: 20px;
  }

  .btn {
    padding: 0.8em 1.5em;
    border-radius: 10px;
    border: none;
    font-weight: bold;
    font-size: 15px;
    transition: all 0.4s ease-in-out;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5em;
    width: 100%;
  }

  .host-btn {
    margin-top: 10px;
    margin-bottom: 20px;
    color: ${(props) => (props.$darkMode ? '#e0e0e0' : '#ffffff')};
    background: linear-gradient(
      135deg,
      ${(props) => (props.$darkMode ? '#1e3a5f' : '#1565c0')},
      ${(props) => (props.$darkMode ? '#2a4a7f' : '#0d47a1')}
    );
    box-shadow: ${(props) =>
      props.$darkMode
        ? 'rgba(0, 0, 0, 0.6) 1px 1px 4px'
        : 'rgba(0, 0, 0, 0.4) 1px 1px 2px'};
  }

  .host-btn:hover {
    transform: translateY(-3px);
    box-shadow: ${(props) =>
      props.$darkMode
        ? '0 8px 15px rgba(0, 0, 0, 0.7)'
        : '0 8px 15px rgba(21, 101, 192, 0.4)'};
  }

  .end-btn {
    margin-bottom: 20px;
    color: ${(props) => (props.$darkMode ? '#e0e0e0' : '#ffffff')};
    background: linear-gradient(
      135deg,
      ${(props) => (props.$darkMode ? '#d32f2f' : '#f44336')},
      ${(props) => (props.$darkMode ? '#b71c1c' : '#c62828')}
    );
    box-shadow: ${(props) =>
      props.$darkMode
        ? 'rgba(0, 0, 0, 0.6) 1px 1px 4px'
        : 'rgba(0, 0, 0, 0.4) 1px 1px 2px'};
  }

  .end-btn:hover {
    transform: translateY(-3px);
    box-shadow: ${(props) =>
      props.$darkMode
        ? '0 8px 15px rgba(0, 0, 0, 0.7)'
        : '0 8px 15px rgba(244, 67, 54, 0.4)'};
  }

  .logout-btn {
    color: ${(props) => (props.$darkMode ? '#e0e0e0' : '#000000')};
    background: linear-gradient(
      135deg,
      ${(props) => (props.$darkMode ? '#3d1e1e' : '#ffebee')},
      ${(props) => (props.$darkMode ? '#5d2e2e' : '#ffcdd2')}
    );
    box-shadow: ${(props) =>
      props.$darkMode
        ? 'rgba(0, 0, 0, 0.6) 1px 1px 4px'
        : 'rgba(0, 0, 0, 0.4) 1px 1px 2px'};
  }

  .logout-btn:hover {
    transform: translateY(-3px);
    box-shadow: ${(props) =>
      props.$darkMode
        ? '0 8px 15px rgba(0, 0, 0, 0.7)'
        : '0 8px 15px rgba(0, 0, 0, 0.2)'};
  }

  .logout-btn:hover .logout-icon {
    animation: ${rotate} 1s linear infinite;
  }

  .logout-icon {
    transition: transform 0.3s ease;
  }

  @media (max-width: 600px) {
    padding: 1em;

    .form {
      width: 95%;
      padding: 1.5em;
    }

    .qr-wrapper {
      padding: 20px;
    }

    .qr-wrapper canvas {
      width: 180px !important;
      height: 180px !important;
    }

    .theme-toggle {
      width: 45px;
      height: 45px;
      font-size: 1.3em;
      top: 15px;
      right: 15px;
    }

    .action-icons {
      top: 15px;
      left: 15px;
      gap: 10px;
    }

    .action-icon {
      padding: 10px;
    }

    .icon {
      width: 20px;
      height: 20px;
    }
  }
`;