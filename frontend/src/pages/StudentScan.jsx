import React, { useEffect, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import API from '../services/api';
import { v4 as uuidv4 } from 'uuid';
import { useNavigate } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import { LogOut, User } from 'lucide-react'; // ✅ icons

export default function StudentScan() {
  const [message, setMessage] = useState('');
  const [scanning, setScanning] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    if (saved !== null) return saved === 'true';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const nav = useNavigate();

  useEffect(() => {
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  useEffect(() => {
    const deviceId = localStorage.getItem('deviceId') || uuidv4();
    localStorage.setItem('deviceId', deviceId);
    let html5QrCode = null;

    Html5Qrcode.getCameras()
      .then(cameras => {
        if (cameras && cameras.length) {
          html5QrCode = new Html5Qrcode('reader');
          html5QrCode
            .start(
              { facingMode: 'environment' },
              { fps: 10, qrbox: 250 },
              qrCodeMessage => onScanned(qrCodeMessage, deviceId),
              () => {}
            )
            .catch(err => console.error('QR start error', err));
        } else {
          setMessage('No camera found. Paste sessionId manually.');
        }
      })
      .catch(err => {
        console.error(err);
        setMessage('Camera unavailable. Paste sessionId manually.');
      });

    return () => {
      if (html5QrCode) html5QrCode.stop().catch(() => {});
    };
  }, []);

  const onScanned = async (text, deviceId) => {
    if (!scanning) return;
    setScanning(false);
    setMessage('Processing...');
    let sessionId = text;
    try {
      const maybe = JSON.parse(text);
      if (maybe.sessionId) sessionId = maybe.sessionId;
    } catch (e) {}
    sendScan(sessionId, deviceId);
  };

  const sendScan = (sessionId, deviceId) => {
    if (!navigator.geolocation) {
      setMessage('Geolocation not available');
      setScanning(true);
      return;
    }
    setDisabled(true);
    navigator.geolocation.getCurrentPosition(
      async pos => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        try {
          const res = await API.post('/student/scan', { sessionId, deviceId, lat, lng });
          setMessage(res.data.message || 'Attendance marked successfully ✅');
          setDisabled(true);
          setScanning(false);
        } catch (err) {
          setMessage(err.response?.data?.message || 'Scan failed');
          setTimeout(() => {
            setScanning(true);
            setDisabled(false);
          }, 2000);
        }
      },
      err => {
        setMessage('Allow location to mark attendance');
        setScanning(true);
        setDisabled(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const manualScan = e => {
    e.preventDefault();
    const deviceId = localStorage.getItem('deviceId');
    const sessionId = e.target.sessionId.value;
    sendScan(sessionId, deviceId);
  };

  return (
    <StyledWrapper $darkMode={darkMode}>
      <button className="theme-toggle" onClick={() => setDarkMode(!darkMode)}>
        {darkMode ? '☀️' : '🌙'}
      </button>
      
      <form className="form" onSubmit={manualScan}>
        <p className="heading">Student Scan</p>
        <div id="reader" className="qr-box"></div>
        <p className="message">{message}</p>

        <input
          className="input"
          name="sessionId"
          placeholder="Or paste sessionId here"
          type="text"
        />

        <button className="btn" type="submit" disabled={disabled}>
          Submit
        </button>

        <div className="actions">
          <button
            type="button"
            className="small-btn logout"
            onClick={() => window.location.href = '/'}
          >
            <LogOut className="icon" size={22} />
          </button>
          <button
            type="button"
            className="small-btn profile"
            onClick={() => nav('/student/profile')}
          >
            <User className="icon" size={22} />
          </button>
        </div>
      </form>
    </StyledWrapper>
  );
}

/* 🔹 Animations */
const pulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.15); }
  100% { transform: scale(1); }
`;

const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

const StyledWrapper = styled.div`
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: ${props => props.$darkMode ? '#0a0a0a' : '#f5f5f5'};
  transition: background 0.3s ease;
  position: relative;

  .theme-toggle {
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${props => props.$darkMode ? '#2d2d2d' : '#ffffff'};
    border: 1px solid ${props => props.$darkMode ? '#444' : '#ddd'};
    border-radius: 50%;
    width: 50px;
    height: 50px;
    font-size: 1.5em;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: ${props => props.$darkMode 
      ? '0 4px 6px rgba(0, 0, 0, 0.5)' 
      : '0 2px 4px rgba(0, 0, 0, 0.1)'};
    z-index: 1000;
  }

  .theme-toggle:hover {
    transform: scale(1.1);
  }

  .form {
    display: flex;
    flex-direction: column;
    gap: 12px;
    background-color: ${props => props.$darkMode ? '#1a1a1a' : '#ffffff'};
    padding: 2.5em;
    border-radius: 25px;
    transition: all 0.4s ease-in-out;
    box-shadow: ${props => props.$darkMode 
      ? 'rgba(0, 0, 0, 0.7) 1px 2px 8px' 
      : 'rgba(0, 0, 0, 0.4) 1px 2px 2px'};
    width: 330px;
    text-align: center;
  }

  .heading {
    color: ${props => props.$darkMode ? '#e0e0e0' : '#000000'};
    padding-bottom: 1em;
    font-weight: bold;
    font-size: 1.4em;
  }

  .qr-box {
    width: 260px;
    height: 260px;
    border: 1px solid ${props => props.$darkMode ? '#444' : '#ccc'};
    margin: 0 auto;
    border-radius: 10px;
    background: ${props => props.$darkMode ? '#0a0a0a' : '#ffffff'};
  }

  .message {
    color: ${props => props.$darkMode ? '#b0b0b0' : '#333'};
    font-size: 0.9em;
    min-height: 1.5em;
  }

  .input {
    border-radius: 5px;
    border: 1px solid ${props => props.$darkMode ? '#444' : 'whitesmoke'};
    background-color: ${props => props.$darkMode ? '#2d2d2d' : 'whitesmoke'};
    color: ${props => props.$darkMode ? '#e0e0e0' : '#000000'};
    outline: none;
    padding: 0.7em;
    transition: 0.4s ease-in-out;
  }

  /* ✅ Submit button (same as before) */
  .btn {
    margin-top: 1em;
    align-self: center;
    padding: 0.8em 1.8em;
    border-radius: 12px;
    border: none;
    color: ${props => props.$darkMode ? '#f0f0f0' : '#0d0d0d'};
    background: linear-gradient(
      135deg,
      ${props => props.$darkMode ? '#2b5876' : '#90caf9'},
      ${props => props.$darkMode ? '#4e4376' : '#9ccef8ff'}
    );
    font-weight: 600;
    letter-spacing: 0.3px;
    transition: all 0.4s ease;
    box-shadow: ${props => props.$darkMode 
      ? '0 4px 10px rgba(0, 0, 0, 0.6)' 
      : '0 4px 10px rgba(0, 0, 0, 0.2)'};
    cursor: pointer;
  }

  .btn:not(:disabled):hover {
    transform: translateY(-3px) scale(1.03);
  }

  .actions {
    display: flex;
    justify-content: space-between;
    margin-top: 1em;
  }

  /* ✅ Logout + Profile buttons with icons + animations */
  .small-btn {
    border: none;
    display: flex;
    justify-content: center;
    align-items: center;
    background: linear-gradient(
      135deg,
      ${props => props.$darkMode ? '#1e3a5f' : '#e3f2fd'},
      ${props => props.$darkMode ? '#2a4a7f' : '#bbdefb'}
    );
    color: ${props => props.$darkMode ? '#f0f0f0' : '#0d0d0d'};
    font-weight: 500;
    padding: 0.6em 1.2em;
    border-radius: 50%;
    width: 45px;
    height: 45px;
    cursor: pointer;
    transition: all 0.35s ease-in-out;
    box-shadow: ${props => props.$darkMode 
      ? '0 3px 10px rgba(0, 0, 0, 0.6)' 
      : '0 3px 8px rgba(0, 0, 0, 0.2)'};
  }

  .small-btn .icon {
    transition: transform 0.4s ease;
  }

  .logout:hover .icon {
    animation: ${spin} 1s linear infinite;
  }

  .profile:hover .icon {
    animation: ${pulse} 0.8s ease-in-out infinite;
  }
`;
