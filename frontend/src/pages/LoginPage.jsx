import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLE_TABS = [
  { key: 'CITIZEN', label: 'Citizen Login', icon: 'bi-person' },
  { key: 'OFFICER', label: 'Officer Login', icon: 'bi-shield-check' },
  { key: 'ADMIN', label: 'Admin Login', icon: 'bi-gear' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole = (searchParams.get('role') || 'CITIZEN').toUpperCase();
  const [selectedPortal, setSelectedPortal] = useState(
    ROLE_TABS.some((t) => t.key === initialRole) ? initialRole : 'CITIZEN'
  );
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form);
      if (user.role === 'ADMIN') navigate('/admin');
      else if (user.role === 'OFFICER') navigate('/officer');
      else navigate('/citizen');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="ct-card p-4">
            <h3 className="fw-bold text-ct-navy mb-1 text-center">Sign In to CivicTrack</h3>
            <p className="text-muted small mb-4 text-center">South Tamil Nadu Public Infrastructure Portal</p>

            <ul className="nav nav-pills nav-fill mb-4 gap-1">
              {ROLE_TABS.map((tab) => (
                <li className="nav-item" key={tab.key}>
                  <button
                    type="button"
                    className={`nav-link btn-sm ${selectedPortal === tab.key ? 'active bg-ct-navy' : 'text-ct-navy bg-light'}`}
                    onClick={() => setSelectedPortal(tab.key)}
                  >
                    <i className={`bi ${tab.icon} me-1`} />
                    {tab.label}
                  </button>
                </li>
              ))}
            </ul>

            {error && <div className="alert alert-danger py-2">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-medium">Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-medium">Password</label>
                <div className="input-group">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="form-control"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                  />
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                  >
                    <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} />
                  </button>
                </div>
              </div>
              <button type="submit" className="btn btn-ct-primary w-100" disabled={loading}>
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" />
                    Signing in...
                  </>
                ) : (
                  `Sign In (${selectedPortal})`
                )}
              </button>
            </form>

            {selectedPortal === 'CITIZEN' ? (
              <div className="text-center mt-3 small">
                New citizen? <Link to="/register" className="text-ct-teal fw-semibold">Create an account</Link>
              </div>
            ) : (
              <div className="text-center mt-3 small text-muted">
                {selectedPortal === 'OFFICER'
                  ? 'Officer accounts are created by an Administrator.'
                  : 'Admin accounts are initialized securely on the server.'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
