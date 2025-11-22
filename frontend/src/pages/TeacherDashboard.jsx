import React, { useState } from 'react';
import API from '../services/api';
import { useNavigate } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import { LogOut, QrCode, Users } from 'lucide-react';

export default function TeacherDashboard() {
  const [studentId, setStudentId] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [year, setYear] = useState(1); 
  const [section, setSection] = useState('A');
  const [parentPhone, setParentPhone] = useState('');
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    if (saved !== null) return saved === 'true';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const nav = useNavigate();

  React.useEffect(() => {
    localStorage.setItem('darkMode', darkMode);
    // Remove body margins
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    document.documentElement.style.margin = '0';
    document.documentElement.style.padding = '0';
  }, [darkMode]);

  const addStudent = async () => {
    try {
      await API.post('/teacher/add-student', {
        studentId,
        name,
        password,
        year,
        section,
        parentPhone
      });
      alert('Student added');
      setStudentId('');
      setName('');
      setPassword('');
      setParentPhone('');
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    window.location.href = '/';
  };

  return (
    <StyledWrapper $darkMode={darkMode}>
      {/* Action Icons */}
      <div className="action-icons">
        <div
          className="action-icon"
          onClick={() => nav('/teacher/host-qr')}
          title="Host QR"
        >
          <QrCode className="icon" size={24} />
        </div>
        <div
          className="action-icon"
          onClick={() => nav('/teacher/list-students')}
          title="List Students"
        >
          <Users className="icon" size={24} />
        </div>
      </div>

      <button className="theme-toggle" onClick={() => setDarkMode(!darkMode)}>
        {darkMode ? '☀️' : '🌙'}
      </button>

      <div className="form">
        <p className="heading">Teacher Dashboard</p>
        <p className="subheading">Add New Student</p>

        <input
          className="input"
          placeholder="Student ID"
          value={studentId}
          onChange={e => setStudentId(e.target.value)}
        />
        
        <input
          className="input"
          placeholder="Name"
          value={name}
          onChange={e => setName(e.target.value)}
        />
        
        <input
          className="input"
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />
        
        <input
          className="input"
          placeholder="Parent's Phone (+countrycode)"
          value={parentPhone}
          onChange={e => setParentPhone(e.target.value)}
        />

        <div className="select-group">
          <label className="select-label">
            Year:
            <select className="select" value={year} onChange={e => setYear(e.target.value)}>
              <option>1</option>
              <option>2</option>
              <option>3</option>
            </select>
          </label>
          
          <label className="select-label">
            Section:
            <select className="select" value={section} onChange={e => setSection(e.target.value)}>
              <option>A</option>
              <option>B</option>
              <option>C</option>
            </select>
          </label>
        </div>
        
        <button className="btn add-btn" onClick={addStudent}>
          Add Student
        </button>

        <button className="btn logout-btn" onClick={logout}>
          <LogOut className="logout-icon" size={20} />
          <span>Logout</span>
        </button>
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

const StyledWrapper = styled.div`
  min-height: 100vh;
  width: 100vw;
  background: ${(props) => (props.$darkMode ? '#0a0a0a' : '#f5f5f5')};
  display: flex;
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
    max-width: 550px;
    border: 1px solid ${(props) =>
      props.$darkMode ? '#1a1a1a' : 'transparent'};
  }

  .form:hover {
    transform: translateX(-0.3em) translateY(-0.3em);
    border: 1px solid ${(props) =>
      props.$darkMode ? '#2d2d2d' : '#171717'};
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

  .input {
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

  .input:focus {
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

  .select-group {
    display: flex;
    gap: 15px;
    margin-bottom: 15px;
  }

  .select-label {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 8px;
    font-size: 14px;
    font-weight: 500;
    color: ${(props) => (props.$darkMode ? '#b0b0b0' : '#666666')};
  }

  .select {
    padding: 12px 15px;
    border: 1px solid ${(props) => (props.$darkMode ? '#444' : '#ddd')};
    border-radius: 10px;
    font-size: 14px;
    background: ${(props) => (props.$darkMode ? '#0a0a0a' : '#f9f9f9')};
    color: ${(props) => (props.$darkMode ? '#e0e0e0' : '#000000')};
    cursor: pointer;
    outline: none;
    transition: all 0.3s ease;
  }

  .select:focus {
    border-color: ${(props) => (props.$darkMode ? '#4ea8de' : '#1565c0')};
    background: ${(props) => (props.$darkMode ? '#1a1a1a' : '#ffffff')};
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
  }

  .add-btn {
    margin-top: 10px;
    margin-bottom: 15px;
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

  .add-btn:hover {
    transform: translateY(-3px);
    box-shadow: ${(props) =>
      props.$darkMode
        ? '0 8px 15px rgba(0, 0, 0, 0.7)'
        : '0 8px 15px rgba(21, 101, 192, 0.4)'};
  }

  .logout-btn {
    align-self: center;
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
    .form {
      width: 95%;
      padding: 1.5em;
    }

    .select-group {
      flex-direction: column;
      gap: 10px;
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