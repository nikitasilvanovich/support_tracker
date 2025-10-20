import { Link, Outlet, useNavigate } from 'react-router-dom';
import apiService from '../services/api';
import '../index.css';

export default function ClientDashboard({ user, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    apiService.logout();
    onLogout && onLogout();
    navigate('/');
  };

  return (
    <div className="client-dashboard">
      <header className="client-header">
        <div className="client-nav">
          <Link to="/" className="nav-logo">
            Support Tracker
          </Link>

          <nav className="nav-links">
            <Link to="/">My Tickets</Link>
          </nav>

          <div className="nav-user">
            <span className="user-name">{user?.username}</span>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="client-main">
        <Outlet />
      </main>

    </div>
  );
}
