import React, { useState, useEffect, useRef } from 'react';
import API from '../services/api';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import styled, { keyframes } from 'styled-components';
import { LogOut, Home, QrCode, Download, FileText, FileSpreadsheet, File } from 'lucide-react';

export default function ListStudents() {
  const [year, setYear] = useState(1);
  const [section, setSection] = useState('A');
  const [subject, setSubject] = useState('');
  const [list, setList] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    if (saved !== null) return saved === 'true';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const dropdownRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('darkMode', darkMode);
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    document.documentElement.style.margin = '0';
    document.documentElement.style.padding = '0';
  }, [darkMode]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    if (showDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDropdown]);

  const fetch = async () => {
    try {
      const res = await API.get('/teacher/list-students', {
        params: { year, section, subject }
      });
      setList(res.data);
      setShowDropdown(false);
    } catch (err) {
      alert('Error fetching list');
    }
  };

  const exportCSV = () => {
    if (!list.length) return alert('No data');
    const headers = ['Student ID', 'Name', 'Year', 'Section', 'Subject', 'Classes Present', 'Classes Absent', 'Percentage', 'Parent Phone'];
    const rows = list.map(r => [r.studentId, r.name, r.year, r.section, r.subject, r.classesPresent || 0, r.classesAbsent || 0, r.percentage, r.parentPhone || 'N/A']);
    const csv = [headers.join(','), ...rows.map(r => r.map(c => `"${('' + c).replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `students_${year}_${section}_${subject || 'all'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setShowDropdown(false);
  };

  const exportPDF = () => {
    if (!list.length) return alert('No data');
    const doc = new jsPDF();
    const columns = ['Student ID', 'Name', 'Year', 'Section', 'Subject', 'Classes Present', 'Classes Absent', 'Percentage', 'Parent Phone'];
    const rows = list.map(r => [r.studentId, r.name, String(r.year), r.section, r.subject, String(r.classesPresent || 0), String(r.classesAbsent || 0), String(r.percentage) + '%', r.parentPhone || 'N/A']);
    doc.autoTable({ head: [columns], body: rows });
    doc.save(`students_${year}_${section}_${subject || 'all'}.pdf`);
    setShowDropdown(false);
  };

  const exportExcel = () => {
    if (!list.length) return alert('No data');
    const data = list.map(r => ({
      'Student ID': r.studentId,
      'Name': r.name,
      'Year': r.year,
      'Section': r.section,
      'Subject': r.subject,
      'Classes Present': r.classesPresent || 0,
      'Classes Absent': r.classesAbsent || 0,
      'Percentage': r.percentage,
      'Parent Phone': r.parentPhone || 'N/A'
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Students');
    XLSX.writeFile(wb, `students_${year}_${section}_${subject || 'all'}.xlsx`);
    setShowDropdown(false);
  };

  const logout = () => {
    localStorage.removeItem('token');
    window.location.href = '/';
  };

  const goToDashboard = () => {
    window.location.href = '/teacher/dashboard';
  };

  const goToHostQR = () => {
    window.location.href = '/teacher/host-qr';
  };

  return (
    <StyledWrapper $darkMode={darkMode}>
      <div className="action-icons">
        <div className="action-icon" onClick={goToDashboard} title="Dashboard">
          <Home className="icon" size={24} />
        </div>
        <div className="action-icon" onClick={goToHostQR} title="Host QR">
          <QrCode className="icon" size={24} />
        </div>
      </div>

      <button className="theme-toggle" onClick={() => setDarkMode(!darkMode)}>
        {darkMode ? '☀️' : '🌙'}
      </button>

      <div className="content">
        <h2 className="header">Student Records</h2>

        <div className="filter-card">
          <div className="filter-header">
            <h3 className="filter-title">Filter Options</h3>
            <button className="btn fetch-btn" onClick={fetch}>
              Fetch Records
            </button>
          </div>

          <div className="filter-grid">
            <div className="filter-item">
              <label className="filter-label">Year</label>
              <select className="select" value={year} onChange={e => setYear(e.target.value)}>
                <option>1</option>
                <option>2</option>
                <option>3</option>
              </select>
            </div>

            <div className="filter-item">
              <label className="filter-label">Section</label>
              <select className="select" value={section} onChange={e => setSection(e.target.value)}>
                <option>A</option>
                <option>B</option>
                <option>C</option>
              </select>
            </div>

            <div className="filter-item full-width">
              <label className="filter-label">Subject (Optional)</label>
              <input
                className="input"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                placeholder="Leave empty for all subjects"
              />
            </div>
          </div>
        </div>

        <div className="export-section">
          <div className="dropdown-container" ref={dropdownRef}>
            <button className="btn export-btn" onClick={() => setShowDropdown(!showDropdown)}>
              <Download size={18} />
              Export Data
            </button>

            {showDropdown && (
              <div className="dropdown-menu">
                <button className="dropdown-item" onClick={exportCSV}>
                  <FileText size={16} />
                  Export CSV
                </button>
                <button className="dropdown-item" onClick={exportPDF}>
                  <File size={16} />
                  Export PDF
                </button>
                <button className="dropdown-item" onClick={exportExcel}>
                  <FileSpreadsheet size={16} />
                  Export Excel
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="table-card">
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Year</th>
                  <th>Section</th>
                  <th>Subject</th>
                  <th>Present</th>
                  <th>Absent</th>
                  <th>Percentage</th>
                  <th>Parent Phone</th>
                </tr>
              </thead>
              <tbody>
                {list.length > 0 ? (
                  list.map((s, i) => (
                    <tr key={i}>
                      <td>{s.studentId}</td>
                      <td>{s.name}</td>
                      <td>{s.year}</td>
                      <td>{s.section}</td>
                      <td>{s.subject}</td>
                      <td>{s.classesPresent || 0}</td>
                      <td>{s.classesAbsent || 0}</td>
                      <td>
                        <span className={`percentage ${s.percentage >= 75 ? 'good' : 'low'}`}>
                          {s.percentage}%
                        </span>
                      </td>
                      <td>{s.parentPhone || 'N/A'}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="9" className="no-data">
                      No data available. Click "Fetch Records" to load student data.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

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
    max-width: 1400px;
    margin: 80px auto 0;
  }

  .header {
    color: ${(props) => (props.$darkMode ? '#e0e0e0' : '#000000')};
    text-align: center;
    font-weight: bold;
    font-size: 2em;
    margin-bottom: 2em;
  }

  .filter-card {
    background-color: ${(props) => (props.$darkMode ? '#1a1a1a' : '#ffffff')};
    padding: 2em;
    border-radius: 20px;
    margin-bottom: 2em;
    transition: all 0.4s ease-in-out;
    box-shadow: ${(props) =>
      props.$darkMode
        ? 'rgba(0, 0, 0, 0.7) 1px 2px 8px'
        : 'rgba(0, 0, 0, 0.4) 1px 2px 2px'};
    border: 1px solid ${(props) => (props.$darkMode ? '#1a1a1a' : 'transparent')};
  }

  .filter-card:hover {
    transform: translateX(-0.3em) translateY(-0.3em);
    border: 1px solid ${(props) => (props.$darkMode ? '#2d2d2d' : '#171717')};
    box-shadow: ${(props) =>
      props.$darkMode
        ? '8px 8px 0px #0a0a0a'
        : '8px 8px 0px #666666'};
  }

  .filter-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5em;
    padding-bottom: 1em;
    border-bottom: 1px solid ${(props) => (props.$darkMode ? '#2d2d2d' : '#e0e0e0')};
    flex-wrap: wrap;
    gap: 15px;
  }

  .filter-title {
    color: ${(props) => (props.$darkMode ? '#e0e0e0' : '#000000')};
    font-size: 1.3em;
    font-weight: 600;
    margin: 0;
  }

  .filter-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1.5em;
  }

  .filter-item {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .filter-item.full-width {
    grid-column: 1 / -1;
  }

  .filter-label {
    font-size: 14px;
    font-weight: 500;
    color: ${(props) => (props.$darkMode ? '#b0b0b0' : '#666666')};
  }

  .input, .select {
    padding: 12px 15px;
    border: 1px solid ${(props) => (props.$darkMode ? '#444' : '#ddd')};
    border-radius: 10px;
    font-size: 14px;
    background: ${(props) => (props.$darkMode ? '#0a0a0a' : '#f9f9f9')};
    color: ${(props) => (props.$darkMode ? '#e0e0e0' : '#000000')};
    outline: none;
    transition: all 0.3s ease;
  }

  .input:focus, .select:focus {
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

  .select {
    cursor: pointer;
  }

  .export-section {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 1.5em;
  }

  .dropdown-container {
    position: relative;
  }

  .dropdown-menu {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    background: ${(props) => (props.$darkMode ? '#1a1a1a' : '#ffffff')};
    border: 1px solid ${(props) => (props.$darkMode ? '#2d2d2d' : '#ddd')};
    border-radius: 10px;
    box-shadow: ${(props) =>
      props.$darkMode
        ? '0 4px 20px rgba(0, 0, 0, 0.7)'
        : '0 4px 20px rgba(0, 0, 0, 0.2)'};
    overflow: hidden;
    min-width: 180px;
    z-index: 100;
  }

  .dropdown-item {
    width: 100%;
    padding: 12px 20px;
    background: transparent;
    color: ${(props) => (props.$darkMode ? '#e0e0e0' : '#000000')};
    border: none;
    border-bottom: 1px solid ${(props) => (props.$darkMode ? '#2d2d2d' : '#f0f0f0')};
    text-align: left;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .dropdown-item:last-child {
    border-bottom: none;
  }

  .dropdown-item:hover {
    background: ${(props) => (props.$darkMode ? '#2d2d2d' : '#f5f5f5')};
  }

  .table-card {
    background-color: ${(props) => (props.$darkMode ? '#1a1a1a' : '#ffffff')};
    padding: 2em;
    border-radius: 20px;
    margin-bottom: 2em;
    transition: all 0.4s ease-in-out;
    box-shadow: ${(props) =>
      props.$darkMode
        ? 'rgba(0, 0, 0, 0.7) 1px 2px 8px'
        : 'rgba(0, 0, 0, 0.4) 1px 2px 2px'};
    border: 1px solid ${(props) => (props.$darkMode ? '#1a1a1a' : 'transparent')};
  }

  .table-card:hover {
    transform: translateX(-0.3em) translateY(-0.3em);
    border: 1px solid ${(props) => (props.$darkMode ? '#2d2d2d' : '#171717')};
    box-shadow: ${(props) =>
      props.$darkMode
        ? '8px 8px 0px #0a0a0a'
        : '8px 8px 0px #666666'};
  }

  .table-container {
    overflow-x: auto;
  }

  .data-table {
    width: 100%;
    border-collapse: collapse;
    min-width: 900px;
  }

  .data-table th {
    background: ${(props) => (props.$darkMode ? '#0a0a0a' : '#f9f9f9')};
    color: ${(props) => (props.$darkMode ? '#e0e0e0' : '#000000')};
    padding: 14px 12px;
    text-align: left;
    border-bottom: 2px solid ${(props) => (props.$darkMode ? '#2d2d2d' : '#ddd')};
    font-weight: 600;
    font-size: 14px;
    position: sticky;
    top: 0;
  }

  .data-table td {
    padding: 12px;
    border-bottom: 1px solid ${(props) => (props.$darkMode ? '#2d2d2d' : '#f0f0f0')};
    color: ${(props) => (props.$darkMode ? '#b0b0b0' : '#333333')};
    font-size: 14px;
  }

  .data-table tbody tr {
    transition: background 0.2s;
  }

  .data-table tbody tr:hover {
    background: ${(props) => (props.$darkMode ? '#0a0a0a' : '#f9f9f9')};
  }

  .percentage {
    padding: 4px 8px;
    border-radius: 6px;
    font-weight: 600;
    font-size: 13px;
  }

  .percentage.good {
    background: ${(props) => (props.$darkMode ? 'rgba(76, 175, 80, 0.2)' : 'rgba(76, 175, 80, 0.1)')};
    color: ${(props) => (props.$darkMode ? '#81c784' : '#2e7d32')};
  }

  .percentage.low {
    background: ${(props) => (props.$darkMode ? 'rgba(244, 67, 54, 0.2)' : 'rgba(244, 67, 54, 0.1)')};
    color: ${(props) => (props.$darkMode ? '#e57373' : '#c62828')};
  }

  .no-data {
    text-align: center !important;
    padding: 40px 20px !important;
    color: ${(props) => (props.$darkMode ? '#666666' : '#999999')} !important;
    font-style: italic;
  }

  .btn {
    padding: 0.7em 1.5em;
    border-radius: 10px;
    border: none;
    font-weight: 600;
    font-size: 14px;
    transition: all 0.4s ease-in-out;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5em;
  }

  .fetch-btn {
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

  .fetch-btn:hover {
    transform: translateY(-2px);
    box-shadow: ${(props) =>
      props.$darkMode
        ? '0 6px 15px rgba(0, 0, 0, 0.7)'
        : '0 6px 15px rgba(21, 101, 192, 0.4)'};
  }

  .export-btn {
    color: ${(props) => (props.$darkMode ? '#e0e0e0' : '#ffffff')};
    background: linear-gradient(
      135deg,
      ${(props) => (props.$darkMode ? '#2d4a2d' : '#2e7d32')},
      ${(props) => (props.$darkMode ? '#3d5a3d' : '#1b5e20')}
    );
    box-shadow: ${(props) =>
      props.$darkMode
        ? 'rgba(0, 0, 0, 0.6) 1px 1px 4px'
        : 'rgba(0, 0, 0, 0.4) 1px 1px 2px'};
  }

  .export-btn:hover {
    transform: translateY(-2px);
    box-shadow: ${(props) =>
      props.$darkMode
        ? '0 6px 15px rgba(0, 0, 0, 0.7)'
        : '0 6px 15px rgba(46, 125, 50, 0.4)'};
  }

  .logout-btn {
    margin: 2em auto 0;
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

  @media (max-width: 768px) {
    padding: 1em;

    .content {
      margin: 60px auto 0;
    }

    .filter-header {
      flex-direction: column;
      align-items: stretch;
    }

    .fetch-btn {
      width: 100%;
    }

    .filter-grid {
      grid-template-columns: 1fr;
    }

    .filter-item.full-width {
      grid-column: 1;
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