import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { PriorityBadge, StatusBadge } from '../../components/common/StatusBadge';
import MediaGallery from '../../components/complaints/MediaGallery';
import { officerService } from '../../services/officerService';
import { complaintService } from '../../services/complaintService';

export const OFFICER_NAV = [
  { to: '/officer', label: 'Dashboard', icon: 'bi-speedometer2', end: true },
  { to: '/officer/complaints', label: 'Assigned Complaints', icon: 'bi-clipboard-check' },
  { to: '/officer/heatmap', label: 'My Area Map', icon: 'bi-map' },
];

export default function OfficerDashboard() {
  const [stats, setStats] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [selected, setSelected] = useState(null);
  const [newStatus, setNewStatus] = useState('IN_PROGRESS');
  const [remarks, setRemarks] = useState('');
  const [repairStage, setRepairStage] = useState('AFTER_REPAIR');
  const [repairFile, setRepairFile] = useState(null);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const loadAll = () => {
    officerService.getDashboard().then(setStats).catch((err) => {
      setError(err.response?.data?.message || 'Failed to load officer dashboard');
    });
    officerService.getAssigned().then(setComplaints).catch(() => {});
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openDetail = async (id) => {
    setMsg('');
    setError('');
    try {
      const detail = await complaintService.getById(id);
      setSelected(detail);
      setNewStatus(detail.status === 'ASSIGNED' ? 'IN_PROGRESS' : 'RESOLVED');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load complaint details');
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setMsg('');
    setError('');
    try {
      await officerService.updateStatus(selected.id, newStatus, remarks);
      setMsg(`Updated ${selected.complaintNumber} to ${newStatus}`);
      setRemarks('');
      loadAll();
      openDetail(selected.id);
    } catch (err) {
      setError(err.response?.data?.message || 'Status update failed');
    }
  };

  const handleUploadPhoto = async (e) => {
    e.preventDefault();
    if (!selected || !repairFile) return;
    setMsg('');
    setError('');
    try {
      await officerService.uploadMedia(selected.id, repairStage, repairFile);
      setMsg(`Uploaded ${repairStage.replace('_', ' ')} photo for ${selected.complaintNumber}`);
      setRepairFile(null);
      openDetail(selected.id);
    } catch (err) {
      setError(err.response?.data?.message || 'Photo upload failed');
    }
  };

  return (
    <DashboardLayout title="Officer Dashboard" navItems={OFFICER_NAV}>
      {error && <div className="alert alert-danger py-2">{error}</div>}
      {msg && <div className="alert alert-success py-2">{msg}</div>}

      {stats && (
        <div className="ct-card p-3 mb-4 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            <h5 className="fw-bold text-ct-navy mb-1">{stats.fullName}</h5>
            <div className="small text-muted">
              <span className="badge bg-ct-navy me-2">{stats.employeeCode}</span>
              {stats.designation} • {stats.departmentName} • {stats.districtName}
            </div>
          </div>
        </div>
      )}

      <div className="row g-3 mb-4">
        {[
          { label: 'Total Assigned', val: stats?.totalAssigned ?? 0, color: 'text-ct-navy' },
          { label: 'Pending', val: stats?.pendingCount ?? 0, color: 'text-primary' },
          { label: 'In Progress', val: stats?.inProgressCount ?? 0, color: 'text-warning' },
          { label: 'Resolved / Closed', val: stats?.resolvedCount ?? 0, color: 'text-success' },
        ].map((c) => (
          <div className="col-sm-6 col-xl-3" key={c.label}>
            <div className="ct-card p-3">
              <div className="text-muted small">{c.label}</div>
              <div className={`fs-3 fw-bold ${c.color}`}>{c.val}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="ct-card p-3 mb-4">
        <h6 className="fw-bold text-ct-navy mb-3">Assigned Complaints</h6>
        {complaints.length === 0 ? (
          <div className="text-center py-4 text-muted">No complaints assigned to you yet.</div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Complaint ID</th>
                  <th>Issue Type</th>
                  <th>Location</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c.id}>
                    <td className="small fw-semibold">{c.complaintNumber}</td>
                    <td>{c.categoryName}</td>
                    <td className="small text-muted">{c.districtName} • {c.townName}</td>
                    <td><PriorityBadge priority={c.priority} /></td>
                    <td><StatusBadge status={c.status} /></td>
                    <td className="small text-muted">{new Date(c.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => openDetail(c.id)}>
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="ct-card p-4">
          <div className="d-flex justify-content-between align-items-start mb-3">
            <div>
              <span className="small text-muted">{selected.complaintNumber}</span>
              <h5 className="fw-bold text-ct-navy mb-1">{selected.title}</h5>
              <p className="small mb-0">{selected.description}</p>
            </div>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setSelected(null)}>Close</button>
          </div>

          <div className="mb-3">
            <h6 className="fw-bold text-ct-navy">Photographs</h6>
            <MediaGallery media={selected.media} />
          </div>

          <div className="row g-4 mt-2">
            <div className="col-md-6">
              <h6 className="fw-bold text-ct-navy">Update Progress</h6>
              <form onSubmit={handleUpdateStatus}>
                <div className="mb-2">
                  <label className="form-label small">New Status</label>
                  <select className="form-select form-select-sm" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                    <option value="UNDER_REVIEW">Under Review</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="RESOLVED">Resolved</option>
                  </select>
                </div>
                <div className="mb-2">
                  <label className="form-label small">Remarks</label>
                  <textarea className="form-control form-control-sm" rows={2} value={remarks} onChange={(e) => setRemarks(e.target.value)} required />
                </div>
                <button type="submit" className="btn btn-ct-primary btn-sm">Save Status</button>
              </form>
            </div>

            <div className="col-md-6">
              <h6 className="fw-bold text-ct-navy">Upload Repair Photo</h6>
              <form onSubmit={handleUploadPhoto}>
                <div className="mb-2">
                  <label className="form-label small">Stage</label>
                  <select className="form-select form-select-sm" value={repairStage} onChange={(e) => setRepairStage(e.target.value)}>
                    <option value="BEFORE_REPAIR">Before Repair</option>
                    <option value="AFTER_REPAIR">After Repair</option>
                  </select>
                </div>
                <div className="mb-2">
                  <input
                    type="file"
                    className="form-control form-control-sm"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => setRepairFile(e.target.files?.[0] || null)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-ct-teal btn-sm">Upload Photo</button>
              </form>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
