import React, { useState, useEffect } from "react";
import styled from "styled-components";

export default function Landing() {
  const [darkMode, setDarkMode] = useState(() => {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    // Remove default body margin/padding
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    document.body.style.overflow = 'hidden';
  }, []);

  return (
    <StyledWrapper $darkMode={darkMode}>
      <button className="theme-toggle" onClick={() => setDarkMode(!darkMode)}>
        {darkMode ? '🌙' : '☀️'}
      </button>

      <div className="form">
        <p className="heading">Attendance</p>
        <p className="subtext">Choose your login type to continue</p>

        <div className="links">
          <a className="btn" href="/student/login">Student Login</a>
          <a className="btn" href="/teacher/login">Teacher Login</a>
        </div>
      </div>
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
    align-items: center;
    background-color: ${props => props.$darkMode ? '#1a1a1a' : '#ffffff'};
    padding: 2.5em;
    border-radius: 25px;
    transition: all 0.4s ease-in-out;
    box-shadow: ${props => props.$darkMode 
      ? 'rgba(0, 0, 0, 0.7) 1px 2px 8px' 
      : 'rgba(0, 0, 0, 0.4) 1px 2px 2px'};
    width: 320px;
    text-align: center;
    border: 1px solid ${props => props.$darkMode ? '#2d2d2d' : 'transparent'};
  }

  .form:hover {
    transform: translateX(-0.4em) translateY(-0.4em);
    border: 1px solid ${props => props.$darkMode ? '#444' : '#666666'};
    box-shadow: ${props => props.$darkMode 
      ? '10px 10px 0px #2d2d2d' 
      : '10px 10px 0px #666666'};
  }

  .heading {
    color: ${props => props.$darkMode ? '#e0e0e0' : '#000000'};
    font-weight: bold;
    font-size: 1.6em;
    margin-bottom: 0.5em;
  }

  .subtext {
    color: ${props => props.$darkMode ? '#b0b0b0' : '#333'};
    margin-bottom: 2em;
    font-size: 1em;
  }

  .links {
    display: flex;
    flex-direction: column;
    gap: 15px;
    width: 100%;
  }

  .btn {
    text-decoration: none;
    display: block;
    text-align: center;
    padding: 0.7em;
    border-radius: 10px;
    background-color: ${props => props.$darkMode ? '#1e3a5f' : '#e3f2fd'};
    color: ${props => props.$darkMode ? '#e0e0e0' : '#000000'};
    font-weight: bold;
    transition: 0.4s ease-in-out;
    box-shadow: ${props => props.$darkMode 
      ? 'rgba(0, 0, 0, 0.6) 1px 1px 3px' 
      : 'rgba(0, 0, 0, 0.4) 1px 1px 1px'};
  }

  .btn:hover {
    box-shadow: ${props => props.$darkMode 
      ? '6px 6px 0px #1a1a1a, -3px -3px 10px #3d3d3d' 
      : '6px 6px 0px #969696, -3px -3px 10px #ffffff'};
    transform: translateX(-0.4em) translateY(-0.4em);
    background-color: ${props => props.$darkMode ? '#2a4a7f' : '#bbdefb'};
  }

  .btn:active {
    transition: 0.2s;
    transform: translateX(0em) translateY(0em);
    box-shadow: none;
  }

  @media (max-width: 600px) {
    .form {
      width: 85%;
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