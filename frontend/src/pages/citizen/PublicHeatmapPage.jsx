import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import InfrastructureHeatmap from '../../components/map/InfrastructureHeatmap';
import apiClient from '../../services/apiClient';
import { CITIZEN_NAV } from './CitizenDashboard';

export default function PublicHeatmapPage() {
  const [points, setPoints] = useState([]);

  const load = (params = {}) => {
    apiClient.get('/heatmap/public', { params }).then((r) => setPoints(r.data)).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <DashboardLayout title="Public Infrastructure Map" navItems={CITIZEN_NAV}>
      <InfrastructureHeatmap points={points} onFilterChange={load} showLocationFilters />
    </DashboardLayout>
  );
}
