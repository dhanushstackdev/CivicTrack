import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { PriorityBadge, StatusBadge } from '../../components/common/StatusBadge';
import { officerService } from '../../services/officerService';
import { OFFICER_NAV } from './OfficerDashboard';

export default function AssignedComplaintsPage() {
  const [items, setItems] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [newStatus, setNewStatus] = useState('IN_PROGRESS');
  const [remarks, setRemarks] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => {
    officerService.getAssigned(statusFilter ? { status: statusFilter } : {}).then(setItems);
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!selected) return;
    try {
      await officerService.updateStatus(selected.id, newStatus, remarks);
      setMsg(`Updated ${selected.complaintNumber} to ${newStatus}`);
      setSelected(null);
      setRemarks('');
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Status update failed');
    }
  };

  return (
    <DashboardLayout title="Assigned Complaints" navItems={OFFICER_NAV}>
      {msg && <div className="alert alert-info py-2">{msg}</div>}
      <div className="ct-card p-3 mb-3 d-flex align-items-center gap-2">
        <label className="small fw-semibold">Status Filter:</label>
        <select
          className="form-select form-select-sm"
          style={{ width: 200 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All</option>
          <option value="ASSIGNED">Assigned</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
        </select>
      </div>

      <div className="ct-card p-3 mb-4">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Number</th>
                <th>Title</th>
                <th>Location</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id}>
                  <td className="small fw-semibold">{c.complaintNumber}</td>
                  <td>{c.title}</td>
                  <td className="small text-muted">{c.districtName} • {c.townName}</td>
                  <td><PriorityBadge priority={c.priority} /></td>
                  <td><StatusBadge status={c.status} /></td>
                  <td>
                    <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setSelected(c)}>
                      Update
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="ct-card p-4" style={{ maxWidth: 600 }}>
          <h6 className="fw-bold text-ct-navy mb-3">Update {selected.complaintNumber}</h6>
          <form onSubmit={handleUpdate}>
            <div className="mb-2">
              <label className="form-label small">New Status</label>
              <select className="form-select form-select-sm" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
              </select>
            </div>
            <div className="mb-3">
              <label className="form-label small">Inspection / Repair Remarks</label>
              <textarea className="form-control form-control-sm" rows={3} value={remarks} onChange={(e) => setRemarks(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-ct-primary btn-sm me-2">Save Update</button>
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setSelected(null)}>Cancel</button>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
