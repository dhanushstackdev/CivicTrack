import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import apiClient from '../../services/apiClient';
import { ADMIN_NAV } from './AdminDashboard';

export default function AdminRewardsPage() {
  const [configs, setConfigs] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [msg, setMsg] = useState('');

  const load = () => {
    apiClient.get('/admin/rewards/configs').then((r) => setConfigs(r.data)).catch(() => {});
    apiClient.get('/admin/rewards/transactions').then((r) => setTransactions(r.data)).catch(() => {});
    apiClient.get('/rewards/leaderboard').then((r) => setLeaderboard(r.data)).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const updateConfig = async (cfg, points, active) => {
    await apiClient.patch(`/admin/rewards/configs/${cfg.id}`, { points: Number(points), active });
    setMsg(`Updated ${cfg.actionType}`);
    load();
  };

  return (
    <DashboardLayout title="Reward Management" navItems={ADMIN_NAV}>
      {msg && <div className="alert alert-success py-2">{msg}</div>}

      <div className="ct-card p-3 mb-4">
        <h6 className="fw-bold text-ct-navy mb-3">Points Configuration</h6>
        <div className="table-responsive">
          <table className="table table-sm align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Action</th>
                <th>Description</th>
                <th>Points</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {configs.map((c) => (
                <tr key={c.id}>
                  <td className="small fw-semibold">{c.actionType}</td>
                  <td className="small">{c.description}</td>
                  <td className="fw-bold text-ct-teal">+{c.points}</td>
                  <td><span className={`badge ${c.active ? 'bg-success' : 'bg-secondary'}`}>{c.active ? 'Active' : 'Disabled'}</span></td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => updateConfig(c, c.points, !c.active)}
                    >
                      {c.active ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="ct-card p-3 h-100">
            <h6 className="fw-bold text-ct-navy mb-3">Recent Reward Transactions</h6>
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Complaint</th>
                    <th>Reason</th>
                    <th>Points</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t) => (
                    <tr key={t.id}>
                      <td className="small fw-semibold">{t.complaintNumber}</td>
                      <td className="small">{t.rewardReason}</td>
                      <td><span className="badge bg-success">+{t.points}</span></td>
                      <td className="small text-muted">{new Date(t.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="col-lg-5">
          <div className="ct-card p-3 h-100">
            <h6 className="fw-bold text-ct-navy mb-3">Top Contributors</h6>
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Citizen</th>
                    <th>Level</th>
                    <th>Points</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((l, i) => (
                    <tr key={i}>
                      <td className="small fw-semibold">{l.displayName}</td>
                      <td><span className="badge bg-ct-navy">{l.achievementLevel}</span></td>
                      <td className="fw-bold text-ct-teal">{l.totalPoints}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
