import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  CloseIcon,
  LogOutIcon,
  MenuIcon,
  PackageIcon,
  PlusIcon,
  ShieldIcon,
  TruckIcon,
} from './Icons';

function NavBar() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    showToast('You have been logged out.', 'info');
    navigate('/login');
  };

  const isActive = (path) => (location.pathname === path ? 'active' : '');

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link
          to={user ? '/my-parcels' : '/login'}
          className="brand"
          onClick={() => setMobileOpen(false)}
        >
          <span className="brand-icon">
            <TruckIcon size={21} />
          </span>
          <span>SwiftParcel</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="nav-desktop">
          {user ? (
            <>
              <nav className="nav-links-group">
                <Link to="/book" className={`nav-link ${isActive('/book')}`}>
                  <PlusIcon size={16} />
                  Book Parcel
                </Link>
                <Link
                  to="/my-parcels"
                  className={`nav-link ${isActive('/my-parcels')}`}
                >
                  <PackageIcon size={16} />
                  My Parcels
                </Link>
                {user.role === 'agent' && (
                  <Link
                    to="/agent"
                    className={`nav-link ${isActive('/agent')}`}
                  >
                    <ShieldIcon size={16} />
                    Agent Panel
                  </Link>
                )}
              </nav>

              <div className="nav-user-area">
                <div className="user-pill">
                  <span className="user-avatar">{userInitial}</span>
                  <span className="user-name">{user.name}</span>
                  <span className={`role-badge role-${user.role}`}>
                    {user.role}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="nav-logout-btn"
                >
                  <LogOutIcon size={16} />
                  Logout
                </button>
              </div>
            </>
          ) : (
            <Link to="/login" className={`nav-link ${isActive('/login')}`}>
              Login / Register
            </Link>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <div className={`mobile-drawer ${mobileOpen ? 'open' : ''}`}>
        {user ? (
          <>
            <div className="user-pill" style={{ alignSelf: 'flex-start' }}>
              <span className="user-avatar">{userInitial}</span>
              <span className="user-name">{user.name}</span>
              <span className={`role-badge role-${user.role}`}>
                {user.role}
              </span>
            </div>
            <Link
              to="/book"
              className={`nav-link ${isActive('/book')}`}
              onClick={() => setMobileOpen(false)}
            >
              <PlusIcon size={16} />
              Book Parcel
            </Link>
            <Link
              to="/my-parcels"
              className={`nav-link ${isActive('/my-parcels')}`}
              onClick={() => setMobileOpen(false)}
            >
              <PackageIcon size={16} />
              My Parcels
            </Link>
            {user.role === 'agent' && (
              <Link
                to="/agent"
                className={`nav-link ${isActive('/agent')}`}
                onClick={() => setMobileOpen(false)}
              >
                <ShieldIcon size={16} />
                Agent Panel
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="nav-logout-btn"
              style={{ alignSelf: 'flex-start', marginTop: '0.25rem' }}
            >
              <LogOutIcon size={16} />
              Logout
            </button>
          </>
        ) : (
          <Link
            to="/login"
            className={`nav-link ${isActive('/login')}`}
            onClick={() => setMobileOpen(false)}
          >
            Login / Register
          </Link>
        )}
      </div>
    </header>
  );
}

export default NavBar;
