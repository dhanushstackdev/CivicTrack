import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { isAuthenticated, user } = useAuth();
  const [trackNumber, setTrackNumber] = useState('');
  const navigate = useNavigate();

  const handleTrack = (e) => {
    e.preventDefault();
    if (trackNumber.trim()) {
      navigate(`/track?number=${encodeURIComponent(trackNumber.trim())}`);
    }
  };

  const dashboardPath = user?.role === 'ADMIN' ? '/admin' : user?.role === 'OFFICER' ? '/officer' : '/citizen';

  return (
    <div className="min-vh-100 d-flex flex-column">
      <nav className="navbar navbar-expand-lg navbar-dark bg-ct-navy py-3">
        <div className="container">
          <Link className="navbar-brand fw-bold d-flex align-items-center gap-2" to="/">
            <i className="bi bi-building-check text-ct-teal" />
            CivicTrack
          </Link>
          <div className="d-flex gap-2">
            <Link to="/track" className="btn btn-outline-light btn-sm">Track Complaint</Link>
            {isAuthenticated ? (
              <Link to={dashboardPath} className="btn btn-ct-teal btn-sm">Go to Dashboard</Link>
            ) : (
              <>
                <Link to="/login?role=citizen" className="btn btn-outline-light btn-sm">Citizen Login</Link>
                <Link to="/login?role=officer" className="btn btn-outline-light btn-sm">Officer Login</Link>
                <Link to="/login?role=admin" className="btn btn-outline-light btn-sm">Admin Login</Link>
                <Link to="/register" className="btn btn-ct-teal btn-sm">Register</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <header className="bg-ct-navy text-white py-5">
        <div className="container py-4">
          <div className="row align-items-center g-4">
            <div className="col-lg-7">
              <span className="badge bg-ct-teal mb-3">South Tamil Nadu Prototype</span>
              <h1 className="display-5 fw-bold mb-3">
                Transparent Public Infrastructure Management for South Tamil Nadu
              </h1>
              <p className="lead text-white-50 mb-4">
                Report road potholes, streetlight outages, drainage blocks, water supply leaks, and sanitation issues with
                photo evidence, ward-level tracking, and accountable resolution workflows.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/register" className="btn btn-ct-teal btn-lg">Report an Issue</Link>
                <Link to="/track" className="btn btn-outline-light btn-lg">Track Status</Link>
              </div>
            </div>
            <div className="col-lg-5">
              <div className="ct-card p-4 text-dark">
                <h5 className="fw-bold text-ct-navy mb-2">Quick Complaint Tracker</h5>
                <p className="text-muted small mb-3">Enter your unique tracking number (e.g., CT-MDU-2026-123456)</p>
                <form onSubmit={handleTrack} className="d-flex gap-2">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="CT-MDU-2026-..."
                    value={trackNumber}
                    onChange={(e) => setTrackNumber(e.target.value)}
                    required
                  />
                  <button type="submit" className="btn btn-ct-primary">Track</button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="container py-5 flex-grow-1">
        <h3 className="fw-bold text-ct-navy text-center mb-4">How CivicTrack Works</h3>
        <div className="row g-4">
          {[
            { icon: 'bi-camera', title: '1. Report with Evidence', desc: 'Select your district, town, and ward, attach photos, and receive a unique tracking number.' },
            { icon: 'bi-person-check', title: '2. Officer Assignment', desc: 'Administrators assign complaints to the concerned department officer with SLA tracking.' },
            { icon: 'bi-tools', title: '3. Repair & Proof', desc: 'Officers update inspection remarks and upload before-and-after repair photographs.' },
            { icon: 'bi-check2-circle', title: '4. Citizen Confirmation', desc: 'Citizens verify the fix, rate the resolution, or request reopening if unresolved.' },
          ].map((step) => (
            <div className="col-md-6 col-lg-3" key={step.title}>
              <div className="ct-card p-4 h-100 text-center">
                <i className={`bi ${step.icon} fs-2 text-ct-teal mb-3 d-block`} />
                <h6 className="fw-bold text-ct-navy">{step.title}</h6>
                <p className="text-muted small mb-0">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="bg-white border-top py-3 text-center small text-muted">
        <div className="container">
          CivicTrack — Independent B.Tech IT Portfolio Prototype for South Tamil Nadu. Not officially affiliated with any government department.
        </div>
      </footer>
    </div>
  );
}
