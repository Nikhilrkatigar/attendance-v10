import React, { useState, useEffect } from 'react';
import API, { setAuthToken } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function TeacherLogin() {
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
    document.body.style.margin = '0';
    document.body.style.padding = '0';
  }, [darkMode]);

  const login = async () => {
    try {
      const res = await API.post('/auth/signin', { username, password, role: 'teacher' });
      localStorage.setItem('token', res.data.token);
      setAuthToken(res.data.token);
      nav('/teacher/dashboard');
    } catch (err) {
      alert(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="login-page">
      <style>
        {`
          body {
            margin: 0;
            padding: 0;
            font-family: consolas;
          }

          /* 🔹 Animated gradient background */
          .login-page {
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            background: ${darkMode 
              ? 'linear-gradient(135deg, #000, #1a1a1a, #2a2a2a)' 
              : 'linear-gradient(135deg, #e0e0e0, #f5f5f5, #ffffff)'};
            background-size: 400% 400%;
            animation: gradientMove 10s ease infinite;
            overflow: hidden;
            position: relative;
            transition: background 0.5s ease;
          }

          @keyframes gradientMove {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }

          /* 🔹 Floating glowing circles */
          .login-page::before,
          .login-page::after {
            content: '';
            position: absolute;
            width: 400px;
            height: 400px;
            background: ${darkMode 
              ? 'radial-gradient(circle, rgba(255,0,87,0.3), transparent 70%)' 
              : 'radial-gradient(circle, rgba(33,150,243,0.2), transparent 70%)'};
            animation: float 8s ease-in-out infinite alternate;
            border-radius: 50%;
            z-index: 0;
          }

          .login-page::before {
            top: 10%;
            left: 20%;
            animation-delay: 0s;
          }

          .login-page::after {
            bottom: 10%;
            right: 20%;
            animation-delay: 2s;
          }

          @keyframes float {
            from { transform: translateY(0) scale(1); }
            to { transform: translateY(-20px) scale(1.05); }
          }

          /* Theme Toggle Button */
          .theme-toggle {
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${darkMode ? '#2d2d2d' : '#ffffff'};
            border: 1px solid ${darkMode ? '#444' : '#ddd'};
            border-radius: 50%;
            width: 50px;
            height: 50px;
            font-size: 1.5em;
            cursor: pointer;
            transition: all 0.3s ease;
            box-shadow: ${darkMode 
              ? '0 4px 6px rgba(0, 0, 0, 0.5)' 
              : '0 2px 4px rgba(0, 0, 0, 0.1)'};
            z-index: 1000;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .theme-toggle:hover {
            transform: scale(1.1);
            box-shadow: ${darkMode 
              ? '0 6px 12px rgba(0, 0, 0, 0.7)' 
              : '0 4px 8px rgba(0, 0, 0, 0.2)'};
          }

          .container {
            width: 350px;
            position: relative;
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 2;
          }

          .card {
            position: relative;
            cursor: pointer;
          }

          .face {
            width: 300px;
            height: 200px;
            transition: 0.5s;
          }

          .face1 {
            position: relative;
            background: ${darkMode ? '#222' : '#333'};
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1;
            transform: translateY(100px);
            border-radius: 10px;
          }

          .card:hover .face1 {
            background: ${darkMode ? '#ff0057' : '#2196F3'};
            transform: translateY(0);
          }

          .face1 .content {
            opacity: 0.8;
            transition: 0.5s;
            text-align: center;
          }

          .face1 .content h3 {
            color: #fff;
            font-size: 1.8em;
            letter-spacing: 1px;
          }

          .face2 {
            position: relative;
            background: ${darkMode ? 'rgba(40, 40, 40, 0.95)' : 'rgba(255,255,255,0.95)'};
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px;
            box-sizing: border-box;
            box-shadow: ${darkMode 
              ? '0 20px 50px rgba(0,0,0,0.8)' 
              : '0 20px 50px rgba(0,0,0,0.3)'};
            transform: translateY(-100px);
            border-radius: 10px;
          }

          .card:hover .face2 {
            transform: translateY(0);
          }

          .face2 .content {
            text-align: center;
            width: 100%;
          }

          .password-wrapper {
            position: relative;
            width: 90%;
            margin: 8px auto;
            display: flex;
            align-items: center;
          }

          .password-wrapper input {
            width: 100%;
            padding: 10px;
            padding-right: 40px;
            border: 1px solid ${darkMode ? '#555' : '#333'};
            outline: none;
            background: ${darkMode ? '#1a1a1a' : '#ffffff'};
            color: ${darkMode ? '#e0e0e0' : '#000000'};
            border-radius: 5px;
            transition: border-color 0.3s;
            box-sizing: border-box;
          }

          .password-wrapper input:focus {
            border-color: ${darkMode ? '#ff0057' : '#2196F3'};
          }

          .eye-toggle {
            position: absolute;
            right: 8px;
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
            color: ${darkMode ? '#e0e0e0' : '#000000'};
          }

          .eye-toggle:hover {
            opacity: 1;
            transform: scale(1.1);
          }

          .eye-toggle:active {
            transform: scale(0.95);
          }

          .face2 .content input {
            width: 90%;
            padding: 10px;
            margin: 8px 0;
            border: 1px solid ${darkMode ? '#555' : '#333'};
            outline: none;
            background: ${darkMode ? '#1a1a1a' : '#ffffff'};
            color: ${darkMode ? '#e0e0e0' : '#000000'};
            border-radius: 5px;
            transition: border-color 0.3s;
          }

          .face2 .content input:focus {
            border-color: ${darkMode ? '#ff0057' : '#2196F3'};
          }

          .face2 .content button {
            margin-top: 10px;
            background: ${darkMode ? '#333' : '#2196F3'};
            color: #fff;
            padding: 8px 15px;
            border: none;
            cursor: pointer;
            transition: 0.3s;
            border-radius: 5px;
          }

          .face2 .content button:hover {
            background: ${darkMode ? '#ff0057' : '#1976D2'};
          }

          .face2 .content p {
            margin-top: 10px;
            color: ${darkMode ? '#b0b0b0' : '#333'};
          }

          .face2 .content a {
            color: ${darkMode ? '#ff0057' : '#2196F3'};
            text-decoration: none;
          }

          .face2 .content a:hover {
            text-decoration: underline;
          }
        `}
      </style>

      <button className="theme-toggle" onClick={() => setDarkMode(!darkMode)}>
        {darkMode ? '☀️' : '🌙'}
      </button>

      <div className="container">
        <div className="card">
          <div className="face face1">
            <div className="content">
              <h3>Teacher Login</h3>
            </div>
          </div>

          <div className="face face2">
            <div className="content">
              <input
                placeholder="Email or Name"
                value={username}
                onChange={e => setUsername(e.target.value)}
              />
              <div className="password-wrapper">
                <input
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
              <button onClick={login}>Login</button>
              <p>Student? <a href="/student/login">Student Login</a></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}