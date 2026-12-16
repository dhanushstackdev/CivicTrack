import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { locationService } from '../../services/locationService';
import { StatusBadge, PriorityBadge } from '../common/StatusBadge';

if (typeof window !== 'undefined') {
  window.L = L;
}

function HeatLayer({ points }) {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => map.invalidateSize(), 150);
    return () => clearTimeout(timer);
  }, [map]);

  useEffect(() => {
    if (!points || points.length === 0) return;
    let layer = null;
    let cancelled = false;

    import('leaflet.heat').then(() => {
      if (cancelled || typeof L.heatLayer !== 'function') return;
      const heatData = points.map((p) => [
        Number(p.latitude),
        Number(p.longitude),
        p.priority === 'CRITICAL' ? 1.0 : p.priority === 'HIGH' ? 0.8 : 0.5,
      ]);
      layer = L.heatLayer(heatData, {
        radius: 28,
        blur: 18,
        maxZoom: 15,
        gradient: { 0.2: '#facc15', 0.55: '#f97316', 0.9: '#dc2626' },
      }).addTo(map);
      const bounds = L.latLngBounds(points.map((p) => [Number(p.latitude), Number(p.longitude)]));
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [30, 30], maxZoom: 14 });
      }
    }).catch(() => {});

    return () => {
      cancelled = true;
      if (layer) map.removeLayer(layer);
    };
  }, [map, points]);

  return null;
}

export default function InfrastructureHeatmap({ points = [], onFilterChange, showLocationFilters = true }) {
  const [districts, setDistricts] = useState([]);
  const [towns, setTowns] = useState([]);
  const [wards, setWards] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({
    districtId: '',
    townId: '',
    wardId: '',
    categoryId: '',
    status: '',
    fromDate: '',
    toDate: '',
  });

  useEffect(() => {
    locationService.getCategories().then(setCategories).catch(() => {});
    if (showLocationFilters) {
      locationService.getDistricts().then(setDistricts).catch(() => {});
    }
  }, [showLocationFilters]);

  useEffect(() => {
    if (!filters.districtId) {
      setTowns([]);
      setWards([]);
      return;
    }
    locationService.getTowns(filters.districtId).then(setTowns).catch(() => {});
  }, [filters.districtId]);

  useEffect(() => {
    if (!filters.townId) {
      setWards([]);
      return;
    }
    locationService.getWards(filters.townId).then(setWards).catch(() => {});
  }, [filters.townId]);

  const updateFilter = (patch) => {
    const next = { ...filters, ...patch };
    setFilters(next);
    const cleaned = Object.fromEntries(Object.entries(next).filter(([, v]) => v !== ''));
    onFilterChange(cleaned);
  };

  return (
    <div>
      <div className="ct-card p-3 mb-3">
        <div className="row g-2 align-items-end">
          {showLocationFilters && (
            <>
              <div className="col-md-2">
                <label className="form-label small fw-medium mb-1">District</label>
                <select className="form-select form-select-sm" value={filters.districtId}
                  onChange={(e) => updateFilter({ districtId: e.target.value, townId: '', wardId: '' })}>
                  <option value="">All</option>
                  {districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className="col-md-2">
                <label className="form-label small fw-medium mb-1">Town</label>
                <select className="form-select form-select-sm" value={filters.townId} disabled={!filters.districtId}
                  onChange={(e) => updateFilter({ townId: e.target.value, wardId: '' })}>
                  <option value="">All</option>
                  {towns.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div className="col-md-2">
                <label className="form-label small fw-medium mb-1">Ward</label>
                <select className="form-select form-select-sm" value={filters.wardId} disabled={!filters.townId}
                  onChange={(e) => updateFilter({ wardId: e.target.value })}>
                  <option value="">All</option>
                  {wards.map((w) => <option key={w.id} value={w.id}>Ward {w.wardNumber}</option>)}
                </select>
              </div>
            </>
          )}
          <div className="col-md-2">
            <label className="form-label small fw-medium mb-1">Category</label>
            <select className="form-select form-select-sm" value={filters.categoryId}
              onChange={(e) => updateFilter({ categoryId: e.target.value })}>
              <option value="">All</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-medium mb-1">Status</label>
            <select className="form-select form-select-sm" value={filters.status}
              onChange={(e) => updateFilter({ status: e.target.value })}>
              <option value="">All</option>
              <option value="SUBMITTED">Submitted</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLVED">Resolved</option>
              <option value="CLOSED">Closed</option>
            </select>
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-medium mb-1">From Date</label>
            <input type="date" className="form-control form-control-sm" value={filters.fromDate}
              onChange={(e) => updateFilter({ fromDate: e.target.value })} />
          </div>
        </div>
        <div className="d-flex gap-3 mt-2 small text-muted">
          <span><span className="badge bg-danger me-1">&nbsp;</span>High Density</span>
          <span><span className="badge bg-warning me-1">&nbsp;</span>Medium Density</span>
          <span><span className="badge text-dark me-1" style={{ backgroundColor: '#facc15' }}>&nbsp;</span>Low Density</span>
          <span className="ms-auto">Showing {points.length} geo-tagged complaints</span>
        </div>
      </div>

      <div className="ct-card overflow-hidden position-relative" style={{ height: 480 }}>
        {points.length === 0 && (
          <div
            className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
            style={{ zIndex: 1000, background: 'rgba(244, 247, 252, 0.78)', pointerEvents: 'none' }}
          >
            <div className="bg-white border rounded-3 px-4 py-3 shadow-sm text-center">
              <i className="bi bi-geo-alt text-ct-royal fs-4 d-block mb-1" />
              <div className="fw-semibold text-ct-navy small">No geo-tagged complaints match the selected filters.</div>
            </div>
          </div>
        )}
        <MapContainer center={[9.5, 77.95]} zoom={8} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <HeatLayer points={points} />
          {points.map((p) => (
            <CircleMarker
              key={p.id}
              center={[Number(p.latitude), Number(p.longitude)]}
              radius={6}
              pathOptions={{ color: '#0f2a4a', fillColor: '#0d9488', fillOpacity: 0.85 }}
            >
              <Popup>
                <div className="small">
                  <div className="fw-bold">{p.complaintNumber}</div>
                  <div className="fw-semibold mb-1">{p.title}</div>
                  <div className="text-muted mb-1">{p.categoryName} • {p.districtName}</div>
                  <div className="d-flex gap-1">
                    <StatusBadge status={p.status} />
                    <PriorityBadge priority={p.priority} />
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
