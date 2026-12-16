import { useEffect, useState } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { StatusBadge } from '../../components/common/StatusBadge';
import { adminService } from '../../services/adminService';

ChartJS.register(ArcElement, Tooltip, Legend);

export const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: 'bi-speedometer2', end: true },
  { to: '/admin/complaints', label: 'Manage & Assign', icon: 'bi-clipboard-data' },
  { to: '/admin/reports', label: 'District Reports', icon: 'bi-bar-chart' },
  { to: '/admin/heatmap', label: 'Infrastructure Heatmap', icon: 'bi-map' },
  { to: '/admin/rewards', label: 'Reward Management', icon: 'bi-award' },
  { to: '/admin/users', label: 'Users & Officers', icon: 'bi-people' },
];

export default function AdminDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    adminService.getDashboard().then(setData).catch(() => {});
  }, []);

  const breakdown = data?.statusBreakdown || {};
  const chartData = {
    labels: Object.keys(breakdown),
    datasets: [
      {
        data: Object.values(breakdown),
        backgroundColor: ['#64748b', '#3b82f6', '#6366f1', '#f59e0b', '#16a34a', '#101b35', '#ef4444', '#cbd5e1'],
        borderWidth: 0,
      },
    ],
  };

  return (
    <DashboardLayout title="Admin Analytics" navItems={ADMIN_NAV}>
      <div className="row g-3 mb-4">
        {[
          { label: 'Total Complaints', val: data?.totalComplaints ?? 0, icon: 'bi-layers', color: 'text-ct-navy' },
          { label: 'Unresolved', val: data?.unresolvedComplaints ?? 0, icon: 'bi-hourglass-split', color: 'text-warning' },
          { label: 'Resolved / Closed', val: data?.resolvedOrClosedComplaints ?? 0, icon: 'bi-check2-circle', color: 'text-success' },
        ].map((k) => (
          <div className="col-md-4" key={k.label}>
            <div className="ct-card p-3 d-flex justify-content-between align-items-center">
              <div>
                <div className="text-muted small">{k.label}</div>
                <div className={`fs-2 fw-bold ${k.color}`}>{k.val}</div>
              </div>
              <span className="rounded-3 p-2 bg-light">
                <i className={`bi ${k.icon} fs-4 ${k.color}`} />
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="ct-card p-4 h-100">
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
        </div>

        <div className="col-lg-4">
          <div className="ct-card p-4 h-100">
            <h6 className="fw-bold text-ct-navy mb-3">Status Distribution</h6>
            {Object.keys(breakdown).length > 0 ? (
              <Doughnut data={chartData} options={{ plugins: { legend: { position: 'bottom' } } }} />
            ) : (
              <div className="text-muted small">No complaint data yet.</div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
