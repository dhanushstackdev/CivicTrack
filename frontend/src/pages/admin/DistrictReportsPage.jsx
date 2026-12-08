import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { adminService } from '../../services/adminService';
import { ADMIN_NAV } from './AdminDashboard';

export default function DistrictReportsPage() {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    adminService.getDistrictReports().then(setReports).catch(() => {});
  }, []);

  return (
    <DashboardLayout title="District-Wise Reports (South Tamil Nadu)" navItems={ADMIN_NAV}>
      <div className="ct-card p-3">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>District</th>
                <th>Code</th>
                <th>Total Complaints</th>
                <th>Unresolved</th>
                <th>Resolved / Closed</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                <tr key={r.districtId}>
                  <td className="fw-semibold">{r.districtName}</td>
                  <td><span className="badge bg-light text-dark border">{r.districtCode}</span></td>
                  <td>{r.totalComplaints}</td>
                  <td className="text-warning fw-semibold">{r.unresolvedCount}</td>
                  <td className="text-success fw-semibold">{r.resolvedOrClosedCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
