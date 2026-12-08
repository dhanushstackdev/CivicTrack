import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { adminService } from '../../services/adminService';
import { locationService } from '../../services/locationService';
import { ADMIN_NAV } from './AdminDashboard';

export default function ManageUsersPage() {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [showForm, setShowForm] = useState(false);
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
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = () => adminService.getUsers().then(setUsers);

  useEffect(() => {
    load();
    locationService.getDepartments().then(setDepartments).catch(() => {});
    locationService.getDistricts().then(setDistricts).catch(() => {});
  }, []);

  const toggle = async (u) => {
    await adminService.toggleUserStatus(u.id, !u.active);
    load();
  };

  const handleCreateOfficer = async (e) => {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      await adminService.createOfficer({
        ...officerForm,
        departmentId: Number(officerForm.departmentId),
        districtId: Number(officerForm.districtId),
      });
      setMsg(`Officer account created for ${officerForm.fullName}`);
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
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create officer account');
    }
  };

  return (
    <DashboardLayout title="Users & Officers" navItems={ADMIN_NAV}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <span className="text-muted small">Manage Citizen, Officer, and Admin accounts</span>
        <button type="button" className="btn btn-ct-teal btn-sm" onClick={() => setShowForm(!showForm)}>
          <i className="bi bi-person-plus me-1" />{showForm ? 'Close Form' : 'Create Officer'}
        </button>
      </div>

      {msg && <div className="alert alert-success py-2">{msg}</div>}
      {error && <div className="alert alert-danger py-2">{error}</div>}

      {showForm && (
        <div className="ct-card p-4 mb-4">
          <h6 className="fw-bold text-ct-navy mb-3">Create New Officer Account</h6>
          <form onSubmit={handleCreateOfficer}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-medium">Full Name</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  value={officerForm.fullName}
                  onChange={(e) => setOfficerForm({ ...officerForm, fullName: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-medium">Email</label>
                <input
                  type="email"
                  className="form-control form-control-sm"
                  value={officerForm.email}
                  onChange={(e) => setOfficerForm({ ...officerForm, email: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-medium">Phone (10 digits)</label>
                <input
                  type="tel"
                  pattern="[0-9]{10}"
                  className="form-control form-control-sm"
                  value={officerForm.phone}
                  onChange={(e) => setOfficerForm({ ...officerForm, phone: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-medium">Password (min 8 chars)</label>
                <input
                  type="password"
                  minLength={8}
                  className="form-control form-control-sm"
                  value={officerForm.password}
                  onChange={(e) => setOfficerForm({ ...officerForm, password: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-medium">Employee Code</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="e.g., OFF-MDU-01"
                  value={officerForm.employeeCode}
                  onChange={(e) => setOfficerForm({ ...officerForm, employeeCode: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-medium">Department</label>
                <select
                  className="form-select form-select-sm"
                  value={officerForm.departmentId}
                  onChange={(e) => setOfficerForm({ ...officerForm, departmentId: e.target.value })}
                  required
                >
                  <option value="">Select Department</option>
                  {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-medium">District</label>
                <select
                  className="form-select form-select-sm"
                  value={officerForm.districtId}
                  onChange={(e) => setOfficerForm({ ...officerForm, districtId: e.target.value })}
                  required
                >
                  <option value="">Select District</option>
                  {districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-medium">Designation</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="e.g., Assistant Engineer"
                  value={officerForm.designation}
                  onChange={(e) => setOfficerForm({ ...officerForm, designation: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="mt-3">
              <button type="submit" className="btn btn-ct-primary btn-sm">Create Officer</button>
            </div>
          </form>
        </div>
      )}

      <div className="ct-card p-3">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="fw-semibold">{u.fullName}</td>
                  <td className="small">{u.email}</td>
                  <td className="small">{u.phone}</td>
                  <td><span className="badge bg-ct-navy">{u.role}</span></td>
                  <td>
                    <span className={`badge ${u.active ? 'bg-success' : 'bg-secondary'}`}>
                      {u.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => toggle(u)}>
                      {u.active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
