import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  CheckCircleIcon,
  DeliveryHeroIllustration,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  PhoneIcon,
  ShieldIcon,
  TruckIcon,
  UserIcon,
  ZapIcon,
} from '../components/Icons';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

function LoginPage() {
  const { user, login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState(
    () => localStorage.getItem('rememberedEmail') || ''
  );
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(
    () => Boolean(localStorage.getItem('rememberedEmail'))
  );
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('customer');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) {
    return (
      <Navigate
        to={user.role === 'agent' ? '/agent' : '/my-parcels'}
        replace
      />
    );
  }

  const switchMode = (registerMode) => {
    setIsRegisterMode(registerMode);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let loggedInUser;
      if (isRegisterMode) {
        loggedInUser = await register({ name, email, password, phone, role });
        showToast(`Welcome to SwiftParcel, ${loggedInUser.name}!`, 'success');
      } else {
        loggedInUser = await login(email, password);
        if (rememberMe) {
          localStorage.setItem('rememberedEmail', email);
        } else {
          localStorage.removeItem('rememberedEmail');
        }
        showToast(`Welcome back, ${loggedInUser.name}!`, 'success');
      }

      navigate(loggedInUser.role === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) {
      setError(err.message);
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-split">
      {/* Left Brand Hero */}
      <section className="auth-hero">
        <div className="auth-hero-inner">
          <div className="auth-brand-pill">
            <TruckIcon size={17} />
            <span>SwiftParcel Logistics</span>
          </div>

          <h1>Delivering Happiness, One Parcel at a Time.</h1>
          <p>
            Book courier pickups in seconds, calculate transparent shipping
            rates live, and track every milestone from hub dispatch to doorstep
            delivery.
          </p>

          <DeliveryHeroIllustration />

          <div className="auth-highlights">
            <div className="highlight-item">
              <span className="highlight-icon">
                <ZapIcon size={20} />
              </span>
              <span>Fast Delivery</span>
            </div>
            <div className="highlight-item">
              <span className="highlight-icon">
                <ShieldIcon size={20} />
              </span>
              <span>Secure Tracking</span>
            </div>
            <div className="highlight-item">
              <span className="highlight-icon">
                <CheckCircleIcon size={20} />
              </span>
              <span>Reliable Service</span>
            </div>
          </div>
        </div>
      </section>

      {/* Right Authentication Card */}
      <section className="auth-panel">
        <div className="auth-card" key={isRegisterMode ? 'register' : 'login'}>
          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab ${!isRegisterMode ? 'active' : ''}`}
              onClick={() => switchMode(false)}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`auth-tab ${isRegisterMode ? 'active' : ''}`}
              onClick={() => switchMode(true)}
            >
              Create Account
            </button>
          </div>

          <h2>{isRegisterMode ? 'Create Your Account' : 'Welcome Back'}</h2>
          <p className="auth-subtitle">
            {isRegisterMode
              ? 'Join SwiftParcel to ship and track parcels effortlessly.'
              : 'Enter your credentials to access your dashboard.'}
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} className="form">
            {isRegisterMode && (
              <>
                <div className="form-group">
                  <label>Full Name</label>
                  <div className="input-wrapper">
                    <span className="input-icon">
                      <UserIcon />
                    </span>
                    <input
                      type="text"
                      className="input-control"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Adarsh Nanera"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Phone Number (10 digits)</label>
                  <div className="input-wrapper">
                    <span className="input-icon">
                      <PhoneIcon />
                    </span>
                    <input
                      type="tel"
                      className="input-control"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9876543210"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Account Role</label>
                  <select
                    className="input-control no-icon"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="customer">Customer (Book & Track)</option>
                    <option value="agent">Delivery Agent (Operations)</option>
                  </select>
                </div>
              </>
            )}

            <div className="form-group">
              <label>Email Address</label>
              <div className="input-wrapper">
                <span className="input-icon">
                  <MailIcon />
                </span>
                <input
                  type="email"
                  className="input-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="input-wrapper">
                <span className="input-icon">
                  <LockIcon />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="input-control has-right-btn"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  minLength={6}
                  required
                />
                <button
                  type="button"
                  className="input-right-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>

            {!isRegisterMode && (
              <div className="form-row-between">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Remember me</span>
                </label>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ marginTop: '0.25rem' }}
            >
              {loading
                ? 'Please wait...'
                : isRegisterMode
                ? 'Create Account'
                : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="auth-switch">
            {isRegisterMode ? (
              <p>
                Already have an account?{' '}
                <button
                  type="button"
                  className="link-button"
                  onClick={() => switchMode(false)}
                >
                  Sign In
                </button>
              </p>
            ) : (
              <p>
                New to SwiftParcel?{' '}
                <button
                  type="button"
                  className="link-button"
                  onClick={() => switchMode(true)}
                >
                  Create an account
                </button>
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default LoginPage;
