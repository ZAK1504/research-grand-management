import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Proposals from './pages/Proposals';
import SubmitProposal from './pages/SubmitProposal';
import ProposalDetail from './pages/ProposalDetail';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Grants from './pages/Grants';
import Milestones from './pages/Milestones';
import Publications from './pages/Publications';
import Users from './pages/Users';

function App() {
  return (
    <AuthProvider>
      <Router>
        <ToastContainer position="top-right" autoClose={3000} />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="proposals" element={<Proposals />} />
            <Route path="proposals/new" element={<SubmitProposal />} />
            <Route path="proposals/:id" element={<ProposalDetail />} />
            <Route path="projects" element={<Projects />} />
            <Route path="projects/:id" element={<ProjectDetail />} />
            <Route path="grants" element={<Grants />} />
            <Route path="milestones" element={<Milestones />} />
            <Route path="publications" element={<Publications />} />
            <Route path="users" element={<Users />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
