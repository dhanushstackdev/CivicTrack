import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import TrackComplaintPage from './pages/TrackComplaintPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import UnauthorizedPage from './pages/UnauthorizedPage';
import CitizenDashboard from './pages/citizen/CitizenDashboard';
import SubmitComplaintPage from './pages/citizen/SubmitComplaintPage';
import MyComplaintsPage from './pages/citizen/MyComplaintsPage';
import CommunityIssuesPage from './pages/citizen/CommunityIssuesPage';
import ComplaintDetailPage from './pages/citizen/ComplaintDetailPage';
import AssistantPage from './pages/citizen/AssistantPage';
import OfficerDashboard from './pages/officer/OfficerDashboard';
import AssignedComplaintsPage from './pages/officer/AssignedComplaintsPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageComplaintsPage from './pages/admin/ManageComplaintsPage';
import DistrictReportsPage from './pages/admin/DistrictReportsPage';
import ManageUsersPage from './pages/admin/ManageUsersPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/track" element={<TrackComplaintPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          <Route path="/citizen" element={<ProtectedRoute allowedRoles={['CITIZEN']}><CitizenDashboard /></ProtectedRoute>} />
          <Route path="/citizen/submit" element={<ProtectedRoute allowedRoles={['CITIZEN']}><SubmitComplaintPage /></ProtectedRoute>} />
          <Route path="/citizen/my" element={<ProtectedRoute allowedRoles={['CITIZEN']}><MyComplaintsPage /></ProtectedRoute>} />
          <Route path="/citizen/community" element={<ProtectedRoute allowedRoles={['CITIZEN']}><CommunityIssuesPage /></ProtectedRoute>} />
          <Route path="/citizen/complaints/:id" element={<ProtectedRoute allowedRoles={['CITIZEN']}><ComplaintDetailPage /></ProtectedRoute>} />
          <Route path="/citizen/assistant" element={<ProtectedRoute allowedRoles={['CITIZEN']}><AssistantPage /></ProtectedRoute>} />

          <Route path="/officer" element={<ProtectedRoute allowedRoles={['OFFICER']}><OfficerDashboard /></ProtectedRoute>} />
          <Route path="/officer/complaints" element={<ProtectedRoute allowedRoles={['OFFICER']}><AssignedComplaintsPage /></ProtectedRoute>} />

          <Route path="/admin" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/complaints" element={<ProtectedRoute allowedRoles={['ADMIN']}><ManageComplaintsPage /></ProtectedRoute>} />
          <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['ADMIN']}><DistrictReportsPage /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['ADMIN']}><ManageUsersPage /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
