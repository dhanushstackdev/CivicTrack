import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import SplashScreen from './components/common/SplashScreen';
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
import MyRewardsPage from './pages/citizen/MyRewardsPage';
import PublicHeatmapPage from './pages/citizen/PublicHeatmapPage';
import AssistantPage from './pages/citizen/AssistantPage';
import OfficerDashboard from './pages/officer/OfficerDashboard';
import AssignedComplaintsPage from './pages/officer/AssignedComplaintsPage';
import OfficerHeatmapPage from './pages/officer/OfficerHeatmapPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageComplaintsPage from './pages/admin/ManageComplaintsPage';
import DistrictReportsPage from './pages/admin/DistrictReportsPage';
import AdminHeatmapPage from './pages/admin/AdminHeatmapPage';
import AdminRewardsPage from './pages/admin/AdminRewardsPage';
import ManageUsersPage from './pages/admin/ManageUsersPage';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <AuthProvider>
      {showSplash ? (
        <SplashScreen onDone={() => setShowSplash(false)} />
      ) : (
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
            <Route path="/citizen/rewards" element={<ProtectedRoute allowedRoles={['CITIZEN']}><MyRewardsPage /></ProtectedRoute>} />
            <Route path="/citizen/heatmap" element={<ProtectedRoute allowedRoles={['CITIZEN']}><PublicHeatmapPage /></ProtectedRoute>} />
            <Route path="/citizen/assistant" element={<ProtectedRoute allowedRoles={['CITIZEN']}><AssistantPage /></ProtectedRoute>} />

            <Route path="/officer" element={<ProtectedRoute allowedRoles={['OFFICER']}><OfficerDashboard /></ProtectedRoute>} />
            <Route path="/officer/complaints" element={<ProtectedRoute allowedRoles={['OFFICER']}><AssignedComplaintsPage /></ProtectedRoute>} />
            <Route path="/officer/heatmap" element={<ProtectedRoute allowedRoles={['OFFICER']}><OfficerHeatmapPage /></ProtectedRoute>} />

            <Route path="/admin" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/complaints" element={<ProtectedRoute allowedRoles={['ADMIN']}><ManageComplaintsPage /></ProtectedRoute>} />
            <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['ADMIN']}><DistrictReportsPage /></ProtectedRoute>} />
            <Route path="/admin/heatmap" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminHeatmapPage /></ProtectedRoute>} />
            <Route path="/admin/rewards" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminRewardsPage /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['ADMIN']}><ManageUsersPage /></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      )}
    </AuthProvider>
  );
}
