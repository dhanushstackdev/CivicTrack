import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { complaintService } from '../../services/complaintService';

export const CITIZEN_NAV = [
  { to: '/citizen', label: 'Dashboard', icon: 'bi-speedometer2', end: true },
  { to: '/citizen/submit', label: 'Submit Complaint', icon: 'bi-plus-circle' },
  { to: '/citizen/my', label: 'My Complaints', icon: 'bi-list-check' },
  { to: '/citizen/community', label: 'Community Issues', icon: 'bi-people' },
  { to: '/citizen/rewards', label: 'My Rewards', icon: 'bi-award' },
  { to: '/citizen/heatmap', label: 'Public Infrastructure Map', icon: 'bi-map' },
  { to: '/citizen/assistant', label: 'AI Assistant', icon: 'bi-chat-dots' },
];

export default function CitizenDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    complaintService.getCitizenDashboard().then(setStats).catch(() => {});
  }, []);

  return (
    <DashboardLayout title="Citizen Dashboard" navItems={CITIZEN_NAV}>
      <div className="ct-card p-4 mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <span className="badge bg-ct-royal mb-2">Citizen Portal</span>
          <h5 className="fw-bold text-ct-navy mb-1">Welcome to CivicTrack</h5>
          <p className="text-muted small mb-0">Report infrastructure issues, track progress, earn rewards, and view your area heatmap.</p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/citizen/submit" className="btn btn-ct-teal btn-sm">
            <i className="bi bi-plus-lg me-1" />Report Issue
          </Link>
          <Link to="/citizen/rewards" className="btn btn-outline-primary btn-sm">
            <i className="bi bi-award me-1" />My Rewards
          </Link>
          <Link to="/citizen/heatmap" className="btn btn-outline-secondary btn-sm">
            <i className="bi bi-map me-1" />Public Map
          </Link>
        </div>
      </div>

      <div className="row g-3 mb-4">
        {[
          { label: 'Total Submitted', val: stats?.totalSubmitted ?? 0, icon: 'bi-file-earmark-text', color: 'text-ct-navy' },
          { label: 'In Progress', val: stats?.inProgressCount ?? 0, icon: 'bi-hourglass-split', color: 'text-warning' },
          { label: 'Resolved', val: stats?.resolvedCount ?? 0, icon: 'bi-check-circle', color: 'text-success' },
          { label: 'Closed', val: stats?.closedCount ?? 0, icon: 'bi-lock', color: 'text-ct-teal' },
        ].map((card) => (
          <div className="col-sm-6 col-xl-3" key={card.label}>
            <div className="ct-card p-3">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <div className="text-muted small">{card.label}</div>
                  <div className={`fs-3 fw-bold ${card.color}`}>{card.val}</div>
                </div>
                <i className={`bi ${card.icon} fs-2 ${card.color} opacity-75`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="ct-card p-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h5 className="fw-bold text-ct-navy mb-1">Spot an infrastructure issue in your ward?</h5>
          <p className="text-muted small mb-0">Submit a complaint with photos and location to alert the concerned department.</p>
        </div>
        <Link to="/citizen/submit" className="btn btn-ct-teal">
          <i className="bi bi-plus-lg me-1" />Report New Issue
        </Link>
      </div>
    </DashboardLayout>
  );
}
