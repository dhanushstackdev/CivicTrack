import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function DashboardLayout({ title, navItems, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = (user?.fullName || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="d-flex min-vh-100">
      <aside
        className="ct-sidebar d-none d-md-flex flex-column p-3 flex-shrink-0"
        style={{ width: collapsed ? 76 : 250, transition: 'width 0.2s ease' }}
      >
        <div className="d-flex align-items-center justify-content-between mb-4 px-1">
          <Link className="text-white text-decoration-none fw-bold fs-5 d-flex align-items-center gap-2" to="/">
            <span className="rounded-2 bg-ct-royal d-inline-flex align-items-center justify-content-center" style={{ width: 32, height: 32 }}>
              <i className="bi bi-building-check text-white" />
            </span>
            {!collapsed && <span>CivicTrack</span>}
          </Link>
          <button
            type="button"
            className="btn btn-sm text-white-50 p-0"
            onClick={() => setCollapsed(!collapsed)}
            title="Toggle sidebar"
          >
            <i className={`bi ${collapsed ? 'bi-chevron-right' : 'bi-chevron-left'}`} />
          </button>
        </div>

        <ul className="nav flex-column flex-grow-1">
          {navItems.map((item) => (
            <li className="nav-item" key={item.to}>
              <NavLink to={item.to} end={item.end} className="nav-link d-flex align-items-center gap-2" title={item.label}>
                <i className={`bi ${item.icon} fs-6`} />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="border-top border-secondary pt-3 mt-3">
          <div className="d-flex align-items-center gap-2 mb-2 px-1">
            <span
              className="rounded-circle bg-ct-royal text-white fw-bold d-inline-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width: 34, height: 34, fontSize: '0.8rem' }}
            >
              {initials}
            </span>
            {!collapsed && (
              <div className="overflow-hidden">
                <div className="text-white small fw-semibold text-truncate">{user?.fullName}</div>
                <div className="text-white-50" style={{ fontSize: '0.72rem' }}>{user?.role}</div>
              </div>
            )}
          </div>
          <button type="button" className="btn btn-outline-light btn-sm w-100" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right me-1" />
            {!collapsed && 'Logout'}
          </button>
        </div>
      </aside>

      <div className="flex-grow-1 d-flex flex-column min-w-0">
        <header className="ct-topbar px-3 px-md-4 py-2 d-flex align-items-center justify-content-between sticky-top">
          <div>
            <div className="small text-muted" style={{ fontSize: '0.75rem' }}>
              CivicTrack / {user?.role}
            </div>
            {title && <h5 className="fw-bold text-ct-navy mb-0">{title}</h5>}
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="badge rounded-pill text-bg-light border text-ct-navy px-3 py-2 d-none d-sm-inline">
              {user?.fullName}
            </span>
            <button type="button" className="btn btn-outline-secondary btn-sm d-md-none" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right" />
            </button>
          </div>
        </header>

        <main className="p-3 p-md-4 flex-grow-1">{children}</main>
      </div>
    </div>
  );
}
