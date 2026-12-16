import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import apiClient from '../../services/apiClient';
import { CITIZEN_NAV } from './CitizenDashboard';

export default function MyRewardsPage() {
  const [summary, setSummary] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);

  useEffect(() => {
    apiClient.get('/rewards/my').then((r) => setSummary(r.data)).catch(() => {});
    apiClient.get('/rewards/leaderboard').then((r) => setLeaderboard(r.data)).catch(() => {});
  }, []);

  return (
    <DashboardLayout title="My Rewards & Achievements" navItems={CITIZEN_NAV}>
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="ct-card p-3">
            <div className="text-muted small">Total Reward Points</div>
            <div className="fs-2 fw-bold text-ct-teal">{summary?.totalPoints ?? 0}</div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="ct-card p-3">
            <div className="text-muted small">Current Achievement Level</div>
            <div className="fs-4 fw-bold text-ct-navy">{summary?.currentLevel ?? 'Starter'}</div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="ct-card p-3">
            <div className="text-muted small">Verified Complaints</div>
            <div className="fs-2 fw-bold text-success">{summary?.verifiedComplaintsCount ?? 0}</div>
          </div>
        </div>
      </div>

      {summary && (
        <div className="ct-card p-4 mb-4">
          <div className="d-flex justify-content-between small fw-medium mb-2">
            <span>Progress to <strong>{summary.nextLevel}</strong></span>
            <span>{summary.pointsToNextLevel} pts remaining</span>
          </div>
          <div className="progress" style={{ height: 14 }}>
            <div
              className="progress-bar bg-ct-teal"
              role="progressbar"
              style={{ width: `${summary.progressPercent}%` }}
            >
              {summary.progressPercent}%
            </div>
          </div>
          <div className="d-flex flex-wrap gap-2 mt-3">
            {[
              { name: 'Active Citizen', pts: 100 },
              { name: 'Community Helper', pts: 300 },
              { name: 'Civic Champion', pts: 500 },
              { name: 'CivicTrack Star', pts: 1000 },
            ].map((b) => {
              const unlocked = summary.badges?.some((ub) => ub.name === b.name);
              return (
                <span key={b.name} className={`badge p-2 ${unlocked ? 'bg-ct-navy' : 'bg-light text-muted border'}`}>
                  <i className={`bi ${unlocked ? 'bi-award-fill text-warning' : 'bi-lock'} me-1`} />
                  {b.name} ({b.pts} pts)
                </span>
              );
            })}
          </div>
        </div>
      )}

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="ct-card p-3 h-100">
            <h6 className="fw-bold text-ct-navy mb-3">Reward History</h6>
            {!summary?.history?.length ? (
              <div className="text-muted small py-3">No reward points earned yet. Points are awarded after officer verification and repair confirmation.</div>
            ) : (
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
                    {summary.history.map((h) => (
                      <tr key={h.id}>
                        <td className="small fw-semibold">{h.complaintNumber}</td>
                        <td className="small">{h.rewardReason}</td>
                        <td><span className="badge bg-success">+{h.points}</span></td>
                        <td className="small text-muted">{new Date(h.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-5">
          <div className="ct-card p-3 h-100">
            <h6 className="fw-bold text-ct-navy mb-3">Citizen Leaderboard</h6>
            {leaderboard.length === 0 ? (
              <div className="text-muted small py-3">No contributors on the leaderboard yet.</div>
            ) : (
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
                    {leaderboard.map((l, idx) => (
                      <tr key={idx}>
                        <td className="small fw-semibold">{l.displayName}</td>
                        <td className="small"><span className="badge bg-ct-navy">{l.achievementLevel}</span></td>
                        <td className="fw-bold text-ct-teal">{l.totalPoints}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
