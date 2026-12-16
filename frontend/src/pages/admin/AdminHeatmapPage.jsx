import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import InfrastructureHeatmap from '../../components/map/InfrastructureHeatmap';
import apiClient from '../../services/apiClient';
import { ADMIN_NAV } from './AdminDashboard';

export default function AdminHeatmapPage() {
  const [data, setData] = useState(null);

  const load = (params = {}) => {
    apiClient.get('/heatmap/admin', { params }).then((r) => setData(r.data)).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <DashboardLayout title="Infrastructure Heatmap (South Tamil Nadu)" navItems={ADMIN_NAV}>
      <div className="row g-3 mb-3">
        {[
          { label: 'Total Complaints', val: data?.totalComplaints ?? 0, color: 'text-ct-navy' },
          { label: 'Pending Complaints', val: data?.pendingComplaints ?? 0, color: 'text-warning' },
          { label: 'High-Density Areas', val: data?.highDensityAreas ?? 0, color: 'text-danger' },
          { label: 'Resolved Complaints', val: data?.resolvedComplaints ?? 0, color: 'text-success' },
        ].map((k) => (
          <div className="col-sm-6 col-xl-3" key={k.label}>
            <div className="ct-card p-3">
              <div className="text-muted small">{k.label}</div>
              <div className={`fs-3 fw-bold ${k.color}`}>{k.val}</div>
            </div>
          </div>
        ))}
      </div>
      <InfrastructureHeatmap points={data?.points || []} onFilterChange={load} showLocationFilters />
    </DashboardLayout>
  );
}
