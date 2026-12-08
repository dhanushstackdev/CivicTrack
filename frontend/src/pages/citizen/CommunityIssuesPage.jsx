import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { PriorityBadge, StatusBadge } from '../../components/common/StatusBadge';
import { complaintService } from '../../services/complaintService';
import { locationService } from '../../services/locationService';
import { CITIZEN_NAV } from './CitizenDashboard';

export default function CommunityIssuesPage() {
  const [districts, setDistricts] = useState([]);
  const [districtId, setDistrictId] = useState('');
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState('');

  const load = (dId) => {
    complaintService.getCommunity(dId || undefined, 0, 20).then((res) => setItems(res.content || []));
  };

  useEffect(() => {
    locationService.getDistricts().then(setDistricts).catch(() => {});
    load('');
  }, []);

  const handleSupport = async (id) => {
    setMsg('');
    try {
      await complaintService.support(id);
      setMsg('Support recorded! Higher support helps prioritize urgent civic issues.');
      load(districtId);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Could not support this complaint');
    }
  };

  return (
    <DashboardLayout title="Community Issues" navItems={CITIZEN_NAV}>
      <div className="ct-card p-3 mb-3 d-flex flex-wrap gap-2 align-items-center justify-content-between">
        <div className="d-flex align-items-center gap-2">
          <label className="small fw-semibold">Filter District:</label>
          <select
            className="form-select form-select-sm"
            style={{ width: 220 }}
            value={districtId}
            onChange={(e) => {
              setDistrictId(e.target.value);
              load(e.target.value);
            }}
          >
            <option value="">All South TN Districts</option>
            {districts.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>
        {msg && <span className="small text-ct-teal fw-medium">{msg}</span>}
      </div>

      <div className="row g-3">
        {items.map((c) => (
          <div className="col-md-6" key={c.id}>
            <div className="ct-card p-3 h-100 d-flex flex-column justify-content-between">
              <div>
                <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                  <span className="small text-muted">{c.complaintNumber}</span>
                  <div className="d-flex gap-1">
                    <PriorityBadge priority={c.priority} />
                    <StatusBadge status={c.status} />
                  </div>
                </div>
                <h6 className="fw-bold text-ct-navy">{c.title}</h6>
                <div className="small text-muted mb-2">{c.districtName} • {c.townName} • {c.wardLabel}</div>
              </div>
              <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                <button type="button" className="btn btn-sm btn-outline-success" onClick={() => handleSupport(c.id)}>
                  <i className="bi bi-hand-thumbs-up me-1" />Support ({c.supportCount})
                </button>
                <Link to={`/citizen/complaints/${c.id}`} className="btn btn-sm btn-outline-primary">Details</Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
