import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar({ favoritesCount = 0 }) {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar" id="main-navbar">
      <div className="navbar-brand">
        <div className="navbar-logo">SA</div>
        <span className="navbar-title">Stock Analyzer</span>
      </div>

      <div className="navbar-right">
        {favoritesCount > 0 && (
          <span className="navbar-fav-count">★ {favoritesCount} favorites</span>
        )}

        <div className="navbar-user">
          <div className="navbar-avatar">
            {user?.username?.charAt(0).toUpperCase() || 'U'}
          </div>
          <span>{user?.username}</span>
        </div>

        <button className="btn-logout" onClick={logout} id="logout-btn">
          Logout
        </button>
      </div>
    </nav>
  );
}
