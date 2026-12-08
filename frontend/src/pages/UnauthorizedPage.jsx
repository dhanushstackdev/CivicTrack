import { Link } from 'react-router-dom';

export default function UnauthorizedPage() {
  return (
    <div className="container py-5 text-center">
      <div className="ct-card p-5 mx-auto" style={{ maxWidth: 480 }}>
        <i className="bi bi-shield-lock text-danger fs-1 mb-3 d-block" />
        <h3 className="fw-bold text-ct-navy">Access Denied</h3>
        <p className="text-muted">You do not have permission to view this page.</p>
        <Link to="/" className="btn btn-ct-primary">Return Home</Link>
      </div>
    </div>
  );
}
