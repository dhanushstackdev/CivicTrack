import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import InfrastructureHeatmap from '../../components/map/InfrastructureHeatmap';
import apiClient from '../../services/apiClient';
import { OFFICER_NAV } from './OfficerDashboard';

export default function OfficerHeatmapPage() {
  const [points, setPoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = (params = {}) => {
    setLoading(true);
    setError('');
    apiClient
      .get('/heatmap/officer', { params })
      .then((r) => setPoints(Array.isArray(r.data) ? r.data : []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load officer area map'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <DashboardLayout title="My Area Map" navItems={OFFICER_NAV}>
      {error && <div className="alert alert-danger py-2">{error}</div>}
      {loading && (
        <div className="d-flex align-items-center gap-2 text-muted small mb-2">
          <div className="spinner-border spinner-border-sm text-ct-royal" role="status" />
          <span>Loading assigned complaint locations...</span>
        </div>
      )}
      <InfrastructureHeatmap points={points} onFilterChange={load} showLocationFilters={false} />
    </DashboardLayout>
  );
}
