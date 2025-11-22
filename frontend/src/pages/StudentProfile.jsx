import React, { useEffect, useState } from "react";
import API from "../services/api";
import styled, { keyframes } from "styled-components";
import { LogOut, ScanLine } from "lucide-react"; // ✅ added scanner icon
import { useNavigate } from "react-router-dom";

export default function StudentProfile() {
  const [data, setData] = useState(null);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("darkMode");
    if (saved !== null) return saved === "true";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });
 const navigate = useNavigate();

  useEffect(() => {
    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  useEffect(() => {
    API.get("/student/profile")
      .then((res) => setData(res.data))
      .catch(() => alert("Please login as student"));
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  if (!data) {
    return (
      <StyledWrapper $darkMode={darkMode}>
        <button className="theme-toggle" onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? "☀️" : "🌙"}
        </button>
        <div className="loading">Loading...</div>
      </StyledWrapper>
    );
  }

  return (
    <StyledWrapper $darkMode={darkMode}>
      {/* 🌟 Top Scanner Icon */}
          <div
        className="scanner-icon"
        onClick={() => navigate("/student/scan")} // ✅ go to StudentScan page
        title="Go to Scanner"
      >
        <ScanLine className="scanner" size={28} />
      </div>

      <button className="theme-toggle" onClick={() => setDarkMode(!darkMode)}>
        {darkMode ? "☀️" : "🌙"}
      </button>

      <div className="form">
        <p className="heading">Student Profile</p>

        <div className="info">
          <p>
            <strong>ID:</strong> {data.studentId}
          </p>
          <p>
            <strong>Name:</strong> {data.name}
          </p>
        </div>

        <div className="table-container">
          <table className="styled-table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Class Taken</th>
                <th>Class Present</th>
                <th>Class Absent</th>
                <th>Percentage</th>
              </tr>
            </thead>
            <tbody>
              {data.attendance.map((r, i) => (
                <tr key={i}>
                  <td>{r.subject}</td>
                  <td>{r.classTaken}</td>
                  <td>{r.classPresent}</td>
                  <td>{r.classAbsent}</td>
                  <td>{r.percentage}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ✅ Animated Logout Button */}
        <button className="btn logout-btn" onClick={logout}>
          <LogOut className="logout-icon" size={20} />
          <span>Logout</span>
        </button>
      </div>
    </StyledWrapper>
  );
}

/* 🔹 Animations */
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
  background: ${(props) => (props.$darkMode ? "#0a0a0a" : "#f5f5f5")};
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2em;
  transition: background 0.3s ease;
  position: relative;

  /* 🌟 Scanner icon top-left */
  .scanner-icon {
    position: fixed;
    top: 20px;
    left: 20px;
    background: ${(props) => (props.$darkMode ? "#1a1a1a" : "#ffffff")};
    border-radius: 50%;
    padding: 10px;
    box-shadow: ${(props) =>
      props.$darkMode
        ? "0 4px 10px rgba(0, 0, 0, 0.7)"
        : "0 4px 10px rgba(0, 0, 0, 0.2)"};
    animation: ${pulse} 2s infinite ease-in-out;
    cursor: pointer;
    transition: transform 0.3s ease;
    z-index: 1000;
  }

  .scanner {
    color: ${(props) => (props.$darkMode ? "#4ea8de" : "#1565c0")};
  }

  .scanner-icon:hover {
    transform: scale(1.1) rotate(8deg);
  }

  .theme-toggle {
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${(props) => (props.$darkMode ? "#2d2d2d" : "#ffffff")};
    border: 1px solid ${(props) => (props.$darkMode ? "#444" : "#ddd")};
    border-radius: 50%;
    width: 50px;
    height: 50px;
    font-size: 1.5em;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: ${(props) =>
      props.$darkMode
        ? "0 4px 6px rgba(0, 0, 0, 0.5)"
        : "0 2px 4px rgba(0, 0, 0, 0.1)"};
    z-index: 1000;
  }

  .theme-toggle:hover {
    transform: scale(1.1);
    box-shadow: ${(props) =>
      props.$darkMode
        ? "0 6px 12px rgba(0, 0, 0, 0.7)"
        : "0 4px 8px rgba(0, 0, 0, 0.2)"};
  }

  .loading {
    font-size: 1.2em;
    color: ${(props) => (props.$darkMode ? "#e0e0e0" : "#333")};
  }

  .form {
    display: flex;
    flex-direction: column;
    background-color: ${(props) => (props.$darkMode ? "#1a1a1a" : "#ffffff")};
    padding: 2.5em;
    border-radius: 25px;
    transition: all 0.4s ease-in-out;
    box-shadow: ${(props) =>
      props.$darkMode
        ? "rgba(0, 0, 0, 0.7) 1px 2px 8px"
        : "rgba(0, 0, 0, 0.4) 1px 2px 2px"};
    width: 90%;
    max-width: 700px;
    border: 1px solid ${(props) =>
      props.$darkMode ? "#2d2d2d" : "transparent"};
  }

  .form:hover {
    transform: translateX(-0.3em) translateY(-0.3em);
    border: 1px solid ${(props) =>
      props.$darkMode ? "#444" : "#171717"};
    box-shadow: ${(props) =>
      props.$darkMode
        ? "8px 8px 0px #2d2d2d"
        : "8px 8px 0px #666666"};
  }

  .heading {
    color: ${(props) => (props.$darkMode ? "#e0e0e0" : "#000000")};
    text-align: center;
    font-weight: bold;
    font-size: 1.5em;
    margin-bottom: 1em;
  }

  .info {
    display: flex;
    justify-content: space-between;
    margin-bottom: 1em;
    font-size: 1em;
    color: ${(props) => (props.$darkMode ? "#b0b0b0" : "#000000")};
  }

  .info strong {
    color: ${(props) => (props.$darkMode ? "#e0e0e0" : "#000000")};
  }

  .table-container {
    overflow-x: auto;
  }

  .styled-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 1em;
    border-radius: 10px;
    overflow: hidden;
  }

  .styled-table th,
  .styled-table td {
    border: 1px solid ${(props) => (props.$darkMode ? "#444" : "#ddd")};
    padding: 10px;
    text-align: center;
    color: ${(props) => (props.$darkMode ? "#e0e0e0" : "#000000")};
  }

  .styled-table th {
    background-color: ${(props) => (props.$darkMode ? "#1e3a5f" : "#e3f2fd")};
    color: ${(props) => (props.$darkMode ? "#e0e0e0" : "#000000")};
    font-weight: bold;
  }

  .styled-table tr:nth-child(even) {
    background-color: ${(props) => (props.$darkMode ? "#2d2d2d" : "#f9f9f9")};
  }

  .styled-table tr:nth-child(odd) {
    background-color: ${(props) => (props.$darkMode ? "#1a1a1a" : "#ffffff")};
  }

  .styled-table tbody tr:hover {
    background-color: ${(props) => (props.$darkMode ? "#3d3d3d" : "#f1f1f1")};
  }

  /* ✅ Logout button styling */
  .logout-btn {
    margin-top: 2em;
    align-self: center;
    padding: 0.7em 1.5em;
    border-radius: 10px;
    border: none;
    color: ${(props) => (props.$darkMode ? "#e0e0e0" : "#000000")};
    background: linear-gradient(
      135deg,
      ${(props) => (props.$darkMode ? "#1e3a5f" : "#e3f2fd")},
      ${(props) => (props.$darkMode ? "#2a4a7f" : "#bbdefb")}
    );
    font-weight: bold;
    transition: all 0.4s ease-in-out;
    box-shadow: ${(props) =>
      props.$darkMode
        ? "rgba(0, 0, 0, 0.6) 1px 1px 4px"
        : "rgba(0, 0, 0, 0.4) 1px 1px 2px"};
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 0.5em;
  }

  .logout-btn:hover {
    transform: translateY(-3px);
    box-shadow: ${(props) =>
      props.$darkMode
        ? "0 8px 15px rgba(0, 0, 0, 0.7)"
        : "0 8px 15px rgba(0, 0, 0, 0.2)"};
  }

  .logout-btn:hover .logout-icon {
    animation: ${rotate} 1s linear infinite;
  }

  .logout-icon {
    transition: transform 0.3s ease;
  }

  @media (max-width: 600px) {
    .info {
      flex-direction: column;
      align-items: flex-start;
    }

    .form {
      width: 95%;
      padding: 1.5em;
    }

    .styled-table th,
    .styled-table td {
      padding: 8px;
      font-size: 0.85em;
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
