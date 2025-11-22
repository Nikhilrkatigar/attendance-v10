import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import StudentLogin from './pages/StudentLogin';
import StudentScan from './pages/StudentScan';
import StudentProfile from './pages/StudentProfile';
import TeacherLogin from './pages/TeacherLogin';
import TeacherRegister from './pages/TeacherRegister';
import TeacherDashboard from './pages/TeacherDashboard';
import HostQR from './pages/HostQR';
import ListStudents from './pages/ListStudents';
import { setAuthToken } from './services/api';
const token = localStorage.getItem('token');
if(token) setAuthToken(token);
function App(){
  return (<BrowserRouter><Routes><Route path="/" element={<Landing/>}/><Route path="/student/login" element={<StudentLogin/>}/><Route path="/student/scan" element={<StudentScan/>}/><Route path="/student/profile" element={<StudentProfile/>}/><Route path="/teacher/login" element={<TeacherLogin/>}/><Route path="/teacher/register" element={<TeacherRegister/>}/><Route path="/teacher/dashboard" element={<TeacherDashboard/>}/><Route path="/teacher/host-qr" element={<HostQR/>}/><Route path="/teacher/list-students" element={<ListStudents/>}/></Routes></BrowserRouter>);
}
createRoot(document.getElementById('root')).render(<App/>);
