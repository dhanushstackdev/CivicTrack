import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { PriorityBadge, StatusBadge } from '../../components/common/StatusBadge';
import { complaintService } from '../../services/complaintService';
import { CITIZEN_NAV } from './CitizenDashboard';

export default function ComplaintDetailPage() {
  const { id } = useParams();
  const [detail, setDetail] = useState(null);
  const [reopenText, setReopenText] = useState('');
  const [rating, setRating] = useState(5);
  const [feedbackComments, setFeedbackComments] = useState('');
  const [notice, setNotice] = useState('');

  const load = () => complaintService.getById(id).then(setDetail);

  useEffect(() => {
    load();
  }, [id]);

  if (!detail) {
    return (
      <DashboardLayout title="Complaint Details" navItems={CITIZEN_NAV}>
        <div className="text-muted">Loading...</div>
      </DashboardLayout>
    );
  }

  const handleConfirm = async () => {
    await complaintService.confirm(id);
    setNotice('Resolution confirmed. Complaint closed.');
    load();
  };

  const handleReopen = async (e) => {
    e.preventDefault();
    await complaintService.reopen(id, reopenText);
    setReopenText('');
    setNotice('Reopen request submitted.');
    load();
  };

  const handleFeedback = async (e) => {
    e.preventDefault();
    try {
      await complaintService.submitFeedback(id, Number(rating), feedbackComments);
      setNotice('Thank you for your feedback!');
      load();
    } catch (err) {
      setNotice(err.response?.data?.message || 'Unable to submit feedback');
    }
  };

  return (
    <DashboardLayout title={`Complaint ${detail.complaintNumber}`} navItems={CITIZEN_NAV}>
      {notice && <div className="alert alert-info py-2">{notice}</div>}
      <div className="ct-card p-4 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
          <div>
            <h4 className="fw-bold text-ct-navy mb-1">{detail.title}</h4>
            <div className="small text-muted">{detail.districtName} • {detail.townName} • {detail.wardLabel}</div>
          </div>
          <div className="d-flex gap-2">
            <PriorityBadge priority={detail.priority} />
            <StatusBadge status={detail.status} />
          </div>
        </div>
        <p className="mb-3">{detail.description}</p>
        <div className="row g-2 small text-muted">
          <div className="col-md-4"><strong>Category:</strong> {detail.categoryName}</div>
          <div className="col-md-4"><strong>Department:</strong> {detail.departmentName}</div>
          <div className="col-md-4"><strong>Landmark:</strong> {detail.addressLandmark || 'N/A'}</div>
        </div>

        {detail.media?.length > 0 && (
          <div className="mt-4">
            <h6 className="fw-bold text-ct-navy">Photographs</h6>
            <div className="d-flex flex-wrap gap-3">
              {detail.media.map((m) => (
                <div key={m.id} className="border rounded p-2 bg-light" style={{ width: 180 }}>
                  <img src={m.url} alt={m.fileName} className="img-fluid rounded mb-1" style={{ height: 110, width: '100%', objectFit: 'cover' }} />
                  <div className="small text-muted text-truncate">{m.mediaStage}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {(detail.status === 'RESOLVED' || detail.status === 'CLOSED') && (
        <div className="row g-4 mb-4">
          {detail.status === 'RESOLVED' && (
            <div className="col-md-6">
              <div className="ct-card p-4 h-100">
                <h6 className="fw-bold text-ct-navy">Confirm or Reopen</h6>
                <p className="small text-muted">If the issue is fixed, confirm to close. Otherwise, request reopening.</p>
                <button type="button" className="btn btn-success btn-sm mb-3" onClick={handleConfirm}>
                  Confirm Resolution
                </button>
                <form onSubmit={handleReopen}>
                  <input
                    type="text"
                    className="form-control form-control-sm mb-2"
                    placeholder="Reason for reopening..."
                    value={reopenText}
                    onChange={(e) => setReopenText(e.target.value)}
                    required
                  />
                  <button type="submit" className="btn btn-outline-danger btn-sm">Request Reopen</button>
                </form>
              </div>
            </div>
          )}
          <div className="col-md-6">
            <div className="ct-card p-4 h-100">
              <h6 className="fw-bold text-ct-navy">Citizen Feedback</h6>
              <form onSubmit={handleFeedback}>
                <div className="mb-2">
                  <label className="form-label small">Rating (1–5)</label>
                  <select className="form-select form-select-sm" value={rating} onChange={(e) => setRating(e.target.value)}>
                    {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} Stars</option>)}
                  </select>
                </div>
                <textarea
                  className="form-control form-control-sm mb-2"
                  rows={2}
                  placeholder="Share your feedback on the repair..."
                  value={feedbackComments}
                  onChange={(e) => setFeedbackComments(e.target.value)}
                />
                <button type="submit" className="btn btn-ct-primary btn-sm">Submit Feedback</button>
              </form>
            </div>
          </div>
        </div>
      )}

      <div className="ct-card p-4">
        <h6 className="fw-bold text-ct-navy mb-3">Audit History</h6>
        <ul className="list-group list-group-flush">
          {detail.history?.map((h) => (
            <li className="list-group-item px-0" key={h.id}>
              <div className="d-flex justify-content-between">
                <div>
                  <StatusBadge status={h.toStatus} />
                  <span className="small text-muted ms-2">by {h.changedByName} ({h.changedByRole})</span>
                </div>
                <span className="small text-muted">{new Date(h.createdAt).toLocaleString()}</span>
              </div>
              <div className="small mt-1">{h.remarks}</div>
            </li>
          ))}
        </ul>
      </div>
    </DashboardLayout>
  );
}
