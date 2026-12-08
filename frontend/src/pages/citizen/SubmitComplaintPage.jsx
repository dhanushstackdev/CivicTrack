import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LocationCascadeSelect from '../../components/complaints/LocationCascadeSelect';
import { locationService } from '../../services/locationService';
import { complaintService } from '../../services/complaintService';
import { CITIZEN_NAV } from './CitizenDashboard';

export default function SubmitComplaintPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [location, setLocation] = useState({ districtId: '', townId: '', wardId: '' });
  const [form, setForm] = useState({
    categoryId: '',
    title: '',
    description: '',
    addressLandmark: '',
    latitude: '',
    longitude: '',
    priority: 'MEDIUM',
  });
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    locationService.getCategories().then(setCategories).catch(() => {});
  }, []);

  const detectGps = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((prev) => ({
          ...prev,
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        }));
      },
      () => setError('Unable to retrieve GPS coordinates')
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        categoryId: Number(form.categoryId),
        districtId: Number(location.districtId),
        townId: Number(location.townId),
        wardId: Number(location.wardId),
        title: form.title,
        description: form.description,
        addressLandmark: form.addressLandmark || null,
        latitude: form.latitude ? Number(form.latitude) : null,
        longitude: form.longitude ? Number(form.longitude) : null,
        priority: form.priority,
      };
      const created = await complaintService.create(payload, files);
      navigate(`/citizen/complaints/${created.id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit complaint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout title="Submit New Complaint" navItems={CITIZEN_NAV}>
      <div className="ct-card p-4" style={{ maxWidth: 860 }}>
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <LocationCascadeSelect value={location} onChange={setLocation} required />
          </div>

          <div className="row g-3 mb-3">
            <div className="col-md-8">
              <label className="form-label fw-medium">Category</label>
              <select
                className="form-select"
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                required
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.departmentName})</option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label fw-medium">Priority</label>
              <select
                className="form-select"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label fw-medium">Complaint Title</label>
            <input
              type="text"
              className="form-control"
              minLength={5}
              maxLength={180}
              placeholder="e.g., Deep pothole near Anna Nagar Bus Stop"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-medium">Detailed Description</label>
            <textarea
              className="form-control"
              rows={4}
              minLength={10}
              placeholder="Describe the issue, safety risk, and affected area..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>

          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label fw-medium">Landmark / Street Address</label>
              <input
                type="text"
                className="form-control"
                value={form.addressLandmark}
                onChange={(e) => setForm({ ...form, addressLandmark: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label fw-medium">Latitude</label>
              <input
                type="number"
                step="any"
                className="form-control"
                value={form.latitude}
                onChange={(e) => setForm({ ...form, latitude: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label fw-medium">Longitude</label>
              <div className="input-group">
                <input
                  type="number"
                  step="any"
                  className="form-control"
                  value={form.longitude}
                  onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                />
                <button type="button" className="btn btn-outline-secondary" onClick={detectGps} title="Use current GPS">
                  <i className="bi bi-geo-alt" />
                </button>
              </div>
            </div>
          </div>

          <div className="mb-4">
            <label className="form-label fw-medium">Upload Photographs (JPEG/PNG/WebP, max 5 MB each)</label>
            <input
              type="file"
              className="form-control"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(e) => setFiles(Array.from(e.target.files || []))}
            />
          </div>

          <button type="submit" className="btn btn-ct-primary px-4" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
