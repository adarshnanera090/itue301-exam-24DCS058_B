import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children, allowedRoles }) {
  const { user, token } = useAuth();

  // Redirect unauthenticated users to LoginPage
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // Restrict access if specific roles are required (e.g., 'agent')
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="container">
        <div className="alert alert-error">
          Access Denied: This page is only available to Courier Agents.
        </div>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;
