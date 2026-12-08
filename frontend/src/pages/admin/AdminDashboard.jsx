import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { StatusBadge } from '../../components/common/StatusBadge';
import { adminService } from '../../services/adminService';

export const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: 'bi-speedometer2', end: true },
  { to: '/admin/complaints', label: 'Manage & Assign', icon: 'bi-clipboard-data' },
  { to: '/admin/reports', label: 'District Reports', icon: 'bi-bar-chart' },
  { to: '/admin/users', label: 'Users & Officers', icon: 'bi-people' },
];

export default function AdminDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    adminService.getDashboard().then(setData).catch(() => {});
  }, []);

  return (
    <DashboardLayout title="Admin Dashboard" navItems={ADMIN_NAV}>
      <div className="row g-3 mb-4">
        {[
          { label: 'Total Complaints', val: data?.totalComplaints ?? 0, color: 'text-ct-navy' },
          { label: 'Unresolved', val: data?.unresolvedComplaints ?? 0, color: 'text-warning' },
          { label: 'Resolved / Closed', val: data?.resolvedOrClosedComplaints ?? 0, color: 'text-success' },
        ].map((k) => (
          <div className="col-md-4" key={k.label}>
            <div className="ct-card p-3">
              <div className="text-muted small">{k.label}</div>
              <div className={`fs-3 fw-bold ${k.color}`}>{k.val}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="ct-card p-4">
        <h6 className="fw-bold text-ct-navy mb-3">Recent Platform Activity</h6>
        <div className="table-responsive">
          <table className="table table-sm table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Number</th>
                <th>Title</th>
                <th>District</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data?.recentComplaints?.map((c) => (
                <tr key={c.id}>
                  <td className="small fw-semibold">{c.complaintNumber}</td>
                  <td>{c.title}</td>
                  <td className="small text-muted">{c.districtName}</td>
                  <td><StatusBadge status={c.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
