import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { adminService } from '../services/adminService';
import { locationService } from '../services/locationService';

const REGISTER_TABS = [
  { key: 'CITIZEN', label: 'Citizen Registration', icon: 'bi-person-plus' },
  { key: 'ADMIN', label: 'Admin Registration', icon: 'bi-gear' },
  { key: 'OFFICER', label: 'Officer Registration', icon: 'bi-shield-check' },
];

export default function RegisterPage() {
  const { register, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = isAuthenticated && user?.role === 'ADMIN';

  const [activeTab, setActiveTab] = useState('CITIZEN');
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    preferredLanguage: 'en',
  });
  const [adminForm, setAdminForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
  });
  const [officerForm, setOfficerForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    departmentId: '',
    districtId: '',
    employeeCode: '',
    designation: '',
  });
  const [departments, setDepartments] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAdmin) {
      locationService.getDepartments().then(setDepartments).catch(() => {});
      locationService.getDistricts().then(setDistricts).catch(() => {});
    }
  }, [isAdmin]);

  const handleCitizenSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await register(form);
      navigate('/citizen');
    } catch (err) {
      const validation = err.response?.data?.validationErrors;
      if (validation) {
        setError(Object.values(validation).join(' | '));
      } else {
        setError(err.response?.data?.message || 'Registration failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await adminService.createAdmin(adminForm);
      setSuccess(`Admin account created for ${adminForm.fullName}.`);
      setAdminForm({ fullName: '', email: '', phone: '', password: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create Admin account');
    } finally {
      setLoading(false);
    }
  };

  const handleOfficerSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await adminService.createOfficer({
        ...officerForm,
        departmentId: Number(officerForm.departmentId),
        districtId: Number(officerForm.districtId),
      });
      setSuccess(`Officer account created for ${officerForm.fullName}.`);
      setOfficerForm({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        departmentId: '',
        districtId: '',
        employeeCode: '',
        designation: '',
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create Officer account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="ct-card p-4">
            <h3 className="fw-bold text-ct-navy mb-1 text-center">CivicTrack Registration</h3>
            <p className="text-muted small mb-4 text-center">Select an account type below</p>

            <ul className="nav nav-pills nav-fill mb-4 gap-1">
              {REGISTER_TABS.map((tab) => (
                <li className="nav-item" key={tab.key}>
                  <button
                    type="button"
                    className={`nav-link btn-sm ${activeTab === tab.key ? 'active bg-ct-navy' : 'text-ct-navy bg-light'}`}
                    onClick={() => {
                      setActiveTab(tab.key);
                      setError('');
                      setSuccess('');
                    }}
                  >
                    <i className={`bi ${tab.icon} me-1`} />
                    {tab.label}
                  </button>
                </li>
              ))}
            </ul>

            {error && <div className="alert alert-danger py-2">{error}</div>}
            {success && <div className="alert alert-success py-2">{success}</div>}

            {activeTab === 'CITIZEN' && (
              <form onSubmit={handleCitizenSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-medium">Full Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    required
                  />
                </div>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-medium">Email</label>
                    <input
                      type="email"
                      className="form-control"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-medium">Phone (10 digits)</label>
                    <input
                      type="tel"
                      pattern="[0-9]{10}"
                      className="form-control"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="row">
                  <div className="col-md-7 mb-3">
                    <label className="form-label fw-medium">Password (min 8 chars)</label>
                    <input
                      type="password"
                      minLength={8}
                      className="form-control"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-5 mb-3">
                    <label className="form-label fw-medium">Preferred Language</label>
                    <select
                      className="form-select"
                      value={form.preferredLanguage}
                      onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })}
                    >
                      <option value="en">English</option>
                      <option value="ta">தமிழ் (Tamil)</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="btn btn-ct-teal w-100" disabled={loading}>
                  {loading ? 'Creating account...' : 'Register as Citizen'}
                </button>
              </form>
            )}

            {activeTab === 'ADMIN' && (
              !isAdmin ? (
                <div className="alert alert-warning mb-0">
                  <strong>Admin Authorization Required:</strong> Public visitors cannot create Admin accounts. Please{' '}
                  <Link to="/login?role=admin" className="fw-semibold">sign in as an existing Admin</Link> to register additional Admins.
                </div>
              ) : (
                <form onSubmit={handleAdminSubmit}>
                  <div className="mb-3">
                    <label className="form-label fw-medium">Full Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={adminForm.fullName}
                      onChange={(e) => setAdminForm({ ...adminForm, fullName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-medium">Email</label>
                      <input
                        type="email"
                        className="form-control"
                        value={adminForm.email}
                        onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-medium">Phone (10 digits)</label>
                      <input
                        type="tel"
                        pattern="[0-9]{10}"
                        className="form-control"
                        value={adminForm.phone}
                        onChange={(e) => setAdminForm({ ...adminForm, phone: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-medium">Password (min 8 chars)</label>
                    <input
                      type="password"
                      minLength={8}
                      className="form-control"
                      value={adminForm.password}
                      onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-ct-primary w-100" disabled={loading}>
                    {loading ? 'Creating Admin...' : 'Create Admin Account'}
                  </button>
                </form>
              )
            )}

            {activeTab === 'OFFICER' && (
              !isAdmin ? (
                <div className="alert alert-warning mb-0">
                  <strong>Admin Authorization Required:</strong> Only an authenticated Administrator can register Officer accounts. Please{' '}
                  <Link to="/login?role=admin" className="fw-semibold">sign in as Admin</Link> first.
                </div>
              ) : (
                <form onSubmit={handleOfficerSubmit}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-medium">Full Name</label>
                      <input
                        type="text"
                        className="form-control"
                        value={officerForm.fullName}
                        onChange={(e) => setOfficerForm({ ...officerForm, fullName: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-medium">Email</label>
                      <input
                        type="email"
                        className="form-control"
                        value={officerForm.email}
                        onChange={(e) => setOfficerForm({ ...officerForm, email: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-medium">Phone (10 digits)</label>
                      <input
                        type="tel"
                        pattern="[0-9]{10}"
                        className="form-control"
                        value={officerForm.phone}
                        onChange={(e) => setOfficerForm({ ...officerForm, phone: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-medium">Password (min 8 chars)</label>
                      <input
                        type="password"
                        minLength={8}
                        className="form-control"
                        value={officerForm.password}
                        onChange={(e) => setOfficerForm({ ...officerForm, password: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-medium">Department</label>
                      <select
                        className="form-select"
                        value={officerForm.departmentId}
                        onChange={(e) => setOfficerForm({ ...officerForm, departmentId: e.target.value })}
                        required
                      >
                        <option value="">Select Department</option>
                        {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-medium">District</label>
                      <select
                        className="form-select"
                        value={officerForm.districtId}
                        onChange={(e) => setOfficerForm({ ...officerForm, districtId: e.target.value })}
                        required
                      >
                        <option value="">Select District</option>
                        {districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-medium">Employee Code</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g., OFF-MDU-01"
                        value={officerForm.employeeCode}
                        onChange={(e) => setOfficerForm({ ...officerForm, employeeCode: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-medium">Designation</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g., Assistant Engineer"
                        value={officerForm.designation}
                        onChange={(e) => setOfficerForm({ ...officerForm, designation: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-ct-primary w-100 mt-3" disabled={loading}>
                    {loading ? 'Creating Officer...' : 'Create Officer Account'}
                  </button>
                </form>
              )
            )}

            <div className="text-center mt-3 small">
              Already registered? <Link to="/login" className="text-ct-navy fw-semibold">Sign In</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
