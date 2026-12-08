import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { officerService } from '../../services/officerService';

export const OFFICER_NAV = [
  { to: '/officer', label: 'Dashboard', icon: 'bi-speedometer2', end: true },
  { to: '/officer/complaints', label: 'Assigned Complaints', icon: 'bi-clipboard-check' },
];

export default function OfficerDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    officerService.getDashboard().then(setStats).catch(() => {});
  }, []);

  return (
    <DashboardLayout title="Officer Dashboard" navItems={OFFICER_NAV}>
      <div className="row g-3">
        {[
          { label: 'Total Assigned', val: stats?.totalAssigned ?? 0, color: 'text-ct-navy' },
          { label: 'In Progress', val: stats?.inProgressCount ?? 0, color: 'text-warning' },
          { label: 'Resolved / Closed', val: stats?.resolvedCount ?? 0, color: 'text-success' },
        ].map((c) => (
          <div className="col-md-4" key={c.label}>
            <div className="ct-card p-3">
              <div className="text-muted small">{c.label}</div>
              <div className={`fs-3 fw-bold ${c.color}`}>{c.val}</div>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
