import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { PriorityBadge, StatusBadge } from '../../components/common/StatusBadge';
import { adminService } from '../../services/adminService';
import { complaintService } from '../../services/complaintService';
import MediaGallery from '../../components/complaints/MediaGallery';
import { ADMIN_NAV } from './AdminDashboard';

export default function ManageComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [assignTarget, setAssignTarget] = useState(null);
  const [viewDetail, setViewDetail] = useState(null);
  const [officerId, setOfficerId] = useState('');
  const [notes, setNotes] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => {
    adminService.getAllComplaints(0, 20).then((res) => setComplaints(res.content || []));
    adminService.getOfficers().then(setOfficers);
  };

  useEffect(() => {
    load();
  }, []);

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!assignTarget || !officerId) return;
    await adminService.assignComplaint(assignTarget.id, Number(officerId), notes);
    setMsg(`Assigned ${assignTarget.complaintNumber}`);
    setAssignTarget(null);
    setOfficerId('');
    setNotes('');
    load();
  };

  return (
    <DashboardLayout title="Manage & Assign Complaints" navItems={ADMIN_NAV}>
      {msg && <div className="alert alert-success py-2">{msg}</div>}
      <div className="ct-card p-3 mb-4">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Number</th>
                <th>Title</th>
                <th>District</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((c) => (
                <tr key={c.id}>
                  <td className="small fw-semibold">{c.complaintNumber}</td>
                  <td>{c.title}</td>
                  <td className="small text-muted">{c.districtName}</td>
                  <td><PriorityBadge priority={c.priority} /></td>
                  <td><StatusBadge status={c.status} /></td>
                  <td>
                    <button type="button" className="btn btn-sm btn-outline-secondary me-1" onClick={() => complaintService.getById(c.id).then(setViewDetail)}>
                      Photos
                    </button>
                    <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setAssignTarget(c)}>
                      Assign
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {viewDetail && (
        <div className="ct-card p-4 mb-4">
          <div className="d-flex justify-content-between align-items-start mb-2">
            <div>
              <span className="small text-muted">{viewDetail.complaintNumber}</span>
              <h6 className="fw-bold text-ct-navy mb-1">{viewDetail.title}</h6>
              <p className="small mb-2">{viewDetail.description}</p>
            </div>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setViewDetail(null)}>Close</button>
          </div>
          <MediaGallery media={viewDetail.media} />
        </div>
      )}

      {assignTarget && (
        <div className="ct-card p-4" style={{ maxWidth: 540 }}>
          <h6 className="fw-bold text-ct-navy mb-3">Assign {assignTarget.complaintNumber}</h6>
          <form onSubmit={handleAssign}>
            <div className="mb-2">
              <label className="form-label small">Officer</label>
              <select className="form-select form-select-sm" value={officerId} onChange={(e) => setOfficerId(e.target.value)} required>
                <option value="">Select Officer</option>
                {officers.map((o) => (
                  <option key={o.id} value={o.id}>{o.fullName} ({o.departmentName} - {o.districtName})</option>
                ))}
              </select>
            </div>
            <div className="mb-3">
              <label className="form-label small">Assignment Notes</label>
              <input type="text" className="form-control form-control-sm" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-ct-primary btn-sm me-2">Confirm Assignment</button>
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setAssignTarget(null)}>Cancel</button>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
