import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function DashboardLayout({ title, navItems, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-vh-100 d-flex flex-column">
      <nav className="navbar navbar-dark bg-ct-navy px-3 px-md-4">
        <Link className="navbar-brand fw-bold d-flex align-items-center gap-2" to="/">
          <i className="bi bi-building-check text-ct-teal" />
          CivicTrack
        </Link>
        <div className="d-flex align-items-center gap-3 text-white small">
          <span className="d-none d-sm-inline">
            {user?.fullName} <span className="badge bg-ct-teal ms-1">{user?.role}</span>
          </span>
          <button type="button" className="btn btn-outline-light btn-sm" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right me-1" />Logout
          </button>
        </div>
      </nav>

      <div className="container-fluid flex-grow-1">
        <div className="row h-100">
          <aside className="col-md-3 col-lg-2 ct-sidebar p-3">
            <div className="small text-uppercase text-white-50 fw-semibold mb-3 px-2">Navigation</div>
            <ul className="nav flex-column">
              {navItems.map((item) => (
                <li className="nav-item" key={item.to}>
                  <NavLink to={item.to} end={item.end} className="nav-link d-flex align-items-center gap-2">
                    <i className={`bi ${item.icon}`} />
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </aside>
          <main className="col-md-9 col-lg-10 p-3 p-md-4">
            {title && <h4 className="fw-bold text-ct-navy mb-4">{title}</h4>}
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
