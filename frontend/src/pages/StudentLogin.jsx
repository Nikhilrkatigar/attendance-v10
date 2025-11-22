import React, { useState, useEffect } from 'react';
import API, { setAuthToken } from '../services/api';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';

export default function StudentLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    if (saved !== null) return saved === 'true';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const nav = useNavigate();

  useEffect(() => {
    localStorage.setItem('darkMode', darkMode);
    // Remove default body margin/padding to fix white borders
    document.body.style.margin = '0';
    document.body.style.padding = '0';
  }, [darkMode]);

  const login = async () => {
    try {
      const res = await API.post('/auth/signin', { username, password, role: 'student' });
      localStorage.setItem('token', res.data.token);
      setAuthToken(res.data.token);
      nav('/student/scan');
    } catch (err) {
      alert(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <StyledWrapper $darkMode={darkMode}>
      <button className="theme-toggle" onClick={() => setDarkMode(!darkMode)}>
        {darkMode ? '🌙' : '☀️'}
      </button>

      <form className="form" onSubmit={e => { e.preventDefault(); login(); }}>
        <p className="heading">Student Login</p>
        <input
          className="input"
          placeholder="Student ID"
          type="text"
          value={username}
          onChange={e => setUsername(e.target.value)}
        />
        <div className="password-wrapper">
          <input
            className="input"
            placeholder="Password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
          <button
            type="button"
            className="eye-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? '👁️' : '👁️‍🗨️'}
          </button>
        </div>
        <button type="submit" className="btn">Login</button>
        <p style={{ textAlign: 'center', marginTop: '1em' }}>
          Teacher? <a href="/teacher/login">Login here</a>
        </p>
      </form>
    </StyledWrapper>
  );
}

const StyledWrapper = styled.div`
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: ${props => props.$darkMode ? '#0a0a0a' : '#f5f5f5'};
  transition: background 0.3s ease;
  position: relative;
  margin: 0;
  padding: 0;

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
    box-shadow: ${props => props.$darkMode 
      ? '0 6px 12px rgba(0, 0, 0, 0.7)' 
      : '0 4px 8px rgba(0, 0, 0, 0.2)'};
  }

  .form {
    display: flex;
    flex-direction: column;
    gap: 10px;
    background-color: ${props => props.$darkMode ? '#1a1a1a' : '#ffffff'};
    padding: 2.5em;
    border-radius: 25px;
    transition: all 0.4s ease-in-out;
    box-shadow: ${props => props.$darkMode 
      ? 'rgba(0, 0, 0, 0.7) 1px 2px 8px' 
      : 'rgba(0, 0, 0, 0.4) 1px 2px 2px'};
    width: 300px;
    border: 1px solid ${props => props.$darkMode ? '#2d2d2d' : 'transparent'};
  }

  .form:hover {
    transform: translateX(-0.5em) translateY(-0.5em);
    border: 1px solid ${props => props.$darkMode ? '#444' : '#666666'};
    box-shadow: ${props => props.$darkMode 
      ? '10px 10px 0px #2d2d2d' 
      : '10px 10px 0px #666666'};
  }

  .heading {
    color: ${props => props.$darkMode ? '#e0e0e0' : '#000000'};
    padding-bottom: 2em;
    text-align: center;
    font-weight: bold;
    font-size: 1.5em;
  }

  .password-wrapper {
    position: relative;
    display: flex;
    align-items: center;
  }

  .password-wrapper .input {
    flex: 1;
    padding-right: 2.5em;
  }

  .eye-toggle {
    position: absolute;
    right: 10px;
    background: transparent;
    border: none;
    cursor: pointer;
    font-size: 1.2em;
    padding: 5px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.2s ease;
    opacity: 0.7;
  }

  .eye-toggle:hover {
    opacity: 1;
    transform: scale(1.1);
  }

  .eye-toggle:active {
    transform: scale(0.95);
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

  .input::placeholder {
    color: ${props => props.$darkMode ? '#888' : '#999'};
  }

  .input:hover {
    box-shadow: ${props => props.$darkMode 
      ? '6px 6px 0px #1a1a1a, -3px -3px 10px #3d3d3d' 
      : '6px 6px 0px #969696, -3px -3px 10px #ffffff'};
  }

  .input:focus {
    background: ${props => props.$darkMode ? '#3d3d3d' : '#ffffff'};
    box-shadow: inset 2px 5px 10px ${props => props.$darkMode 
      ? 'rgba(0, 0, 0, 0.7)' 
      : 'rgba(0,0,0,0.3)'};
  }

  .form .btn {
    margin-top: 2em;
    align-self: center;
    padding: 0.7em 1.5em;
    border-radius: 10px;
    border: none;
    color: ${props => props.$darkMode ? '#e0e0e0' : '#000000'};
    background-color: ${props => props.$darkMode ? '#1e3a5f' : '#e3f2fd'};
    font-weight: bold;
    transition: 0.4s ease-in-out;
    box-shadow: ${props => props.$darkMode 
      ? 'rgba(0, 0, 0, 0.6) 1px 1px 3px' 
      : 'rgba(0, 0, 0, 0.4) 1px 1px 1px'};
    cursor: pointer;
  }

  .form .btn:hover {
    box-shadow: ${props => props.$darkMode 
      ? '6px 6px 0px #1a1a1a, -3px -3px 10px #3d3d3d' 
      : '6px 6px 0px #969696, -3px -3px 10px #ffffff'};
    transform: translateX(-0.5em) translateY(-0.5em);
    background-color: ${props => props.$darkMode ? '#2a4a7f' : '#bbdefb'};
  }

  .form .btn:active {
    transition: 0.2s;
    transform: translateX(0em) translateY(0em);
    box-shadow: none;
  }

  p {
    color: ${props => props.$darkMode ? '#b0b0b0' : '#000000'};
  }

  a {
    color: ${props => props.$darkMode ? '#64b5f6' : '#1976d2'};
    text-decoration: none;
    font-weight: 500;
    transition: 0.3s;
  }

  a:hover {
    text-decoration: underline;
    color: ${props => props.$darkMode ? '#90caf9' : '#1565c0'};
  }

  @media (max-width: 600px) {
    .form {
      width: 90%;
      padding: 2em;
    }

    .theme-toggle {
      width: 45px;
      height: 45px;
      font-size: 1.3em;
      top: 15px;
      right: 15px;
    }
  }
`;