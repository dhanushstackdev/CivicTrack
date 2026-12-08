import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { PriorityBadge, StatusBadge } from '../../components/common/StatusBadge';
import { complaintService } from '../../services/complaintService';
import { CITIZEN_NAV } from './CitizenDashboard';

export default function MyComplaintsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    complaintService
      .getMy(0, 20)
      .then((res) => setItems(res.content || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="My Submitted Complaints" navItems={CITIZEN_NAV}>
      <div className="ct-card p-3">
        {loading ? (
          <div className="text-center py-4 text-muted">Loading complaints...</div>
        ) : items.length === 0 ? (
          <div className="text-center py-5 text-muted">
            You have not submitted any complaints yet. <Link to="/citizen/submit">Submit one now</Link>.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Number</th>
                  <th>Title</th>
                  <th>Location</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Supports</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((c) => (
                  <tr key={c.id}>
                    <td className="fw-semibold small">{c.complaintNumber}</td>
                    <td>{c.title}</td>
                    <td className="small text-muted">{c.districtName} • {c.townName}</td>
                    <td><PriorityBadge priority={c.priority} /></td>
                    <td><StatusBadge status={c.status} /></td>
                    <td><span className="badge bg-light text-dark border">{c.supportCount}</span></td>
                    <td>
                      <Link to={`/citizen/complaints/${c.id}`} className="btn btn-sm btn-outline-primary">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
