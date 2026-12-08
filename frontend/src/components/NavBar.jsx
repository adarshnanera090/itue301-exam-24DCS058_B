import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to={user ? '/my-parcels' : '/login'} className="brand">
          SwiftParcel
        </Link>

        <div className="nav-links">
          {user ? (
            <>
              <Link to="/book" className="nav-link">
                Book Parcel
              </Link>
              <Link to="/my-parcels" className="nav-link">
                My Parcels
              </Link>
              {user.role === 'agent' && (
                <Link to="/agent" className="nav-link nav-link-agent">
                  Agent Panel
                </Link>
              )}
              <span className="user-badge">
                {user.name} ({user.role})
              </span>
              <button onClick={handleLogout} className="btn btn-outline btn-sm">
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="nav-link">
              Login / Register
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

export default NavBar;
