import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { complaintService } from '../services/complaintService';
import { PriorityBadge, StatusBadge } from '../components/common/StatusBadge';

export default function TrackComplaintPage() {
  const [searchParams] = useSearchParams();
  const [number, setNumber] = useState(searchParams.get('number') || '');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const lookup = async (num) => {
    if (!num?.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const data = await complaintService.track(num.trim());
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Complaint not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initial = searchParams.get('number');
    if (initial) lookup(initial);
  }, [searchParams]);

  return (
    <div className="min-vh-100 bg-light">
      <nav className="navbar navbar-dark bg-ct-navy px-4">
        <Link className="navbar-brand fw-bold" to="/">
          <i className="bi bi-building-check text-ct-teal me-2" />CivicTrack
        </Link>
        <Link to="/login" className="btn btn-outline-light btn-sm">Sign In</Link>
      </nav>

      <div className="container py-5" style={{ maxWidth: 820 }}>
        <div className="ct-card p-4 mb-4">
          <h4 className="fw-bold text-ct-navy mb-3">Public Complaint Tracker</h4>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              lookup(number);
            }}
            className="d-flex gap-2"
          >
            <input
              type="text"
              className="form-control"
              placeholder="Enter Complaint Number (e.g. CT-MDU-2026-123456)"
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              required
            />
            <button type="submit" className="btn btn-ct-primary" disabled={loading}>
              {loading ? 'Searching...' : 'Track'}
            </button>
          </form>
        </div>

        {error && <div className="alert alert-warning">{error}</div>}

        {result && (
          <div className="ct-card p-4">
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
              <div>
                <span className="text-muted small">{result.complaintNumber}</span>
                <h5 className="fw-bold text-ct-navy mb-1">{result.title}</h5>
                <div className="small text-muted">
                  {result.districtName} • {result.townName} • {result.wardLabel}
                </div>
              </div>
              <div className="d-flex gap-2">
                <PriorityBadge priority={result.priority} />
                <StatusBadge status={result.status} />
              </div>
            </div>

            <div className="row g-2 small mb-4">
              <div className="col-sm-6"><strong>Category:</strong> {result.categoryName}</div>
              <div className="col-sm-6"><strong>Department:</strong> {result.departmentName}</div>
            </div>

            <h6 className="fw-bold text-ct-navy mb-3">Status Timeline</h6>
            <ul className="list-group list-group-flush">
              {result.history?.map((h) => (
                <li className="list-group-item px-0" key={h.id}>
                  <div className="d-flex justify-content-between">
                    <StatusBadge status={h.toStatus} />
                    <span className="small text-muted">{new Date(h.createdAt).toLocaleString()}</span>
                  </div>
                  <div className="small mt-1">{h.remarks}</div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
