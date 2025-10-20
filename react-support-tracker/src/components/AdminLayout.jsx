import { Link, Outlet, useLocation } from 'react-router-dom';
import apiService from '../services/api';
import '../index.css';

export default function AdminLayout({ user, onLogout }) {
  const location = useLocation();

  const handleLogout = () => {
    apiService.logout();
    onLogout && onLogout();
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="admin-wrapper">
      <div className="admin-header">
        <div className="admin-logo">
          <Link to="/admin/tickets">Support Admin</Link>
        </div>

        <ul className="admin-menu">
          <li>
            <Link
              to="/admin/tickets"
              className={isActive('/admin/tickets') ? 'active' : ''}
            >
              Tickets
            </Link>
          </li>
          <li>
            <Link
              to="/admin/statuses"
              className={isActive('/admin/statuses') ? 'active' : ''}
            >
              Statuses
            </Link>
          </li>
          <li>
            <Link
              to="/admin/tags"
              className={isActive('/admin/tags') ? 'active' : ''}
            >
              Tags
            </Link>
          </li>
        </ul>

        <div className="admin-user">
          <span>{user?.username || 'admin'}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </div>

      <div className="admin-content">
        <Outlet />
      </div>
    </div>
  );
}
