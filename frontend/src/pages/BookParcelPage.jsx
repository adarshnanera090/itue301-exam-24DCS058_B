import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookingHeroIllustration,
  BuildingIcon,
  CheckCircleIcon,
  ClockIcon,
  MapPinIcon,
  PackageIcon,
  TruckIcon,
  WeightIcon,
  ZapIcon,
} from '../components/Icons';
import { API_URL, useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

// Calculate estimated charge dynamically using the exam formula
const calculateChargeBreakdown = (weightKg, serviceType) => {
  const weight = Number(weightKg);
  if (!weight || weight <= 0) {
    return { base: 0, weightFee: 0, expressFee: 0, total: 0 };
  }

  const base = 50;
  const weightFee = 20 * weight;
  const normalTotal = base + weightFee;
  const expressFee = serviceType === 'express' ? normalTotal * 0.5 : 0;
  const total = Math.round(normalTotal + expressFee);

  return {
    base,
    weightFee: Math.round(weightFee),
    expressFee: Math.round(expressFee),
    total,
  };
};

function BookParcelPage() {
  const { token } = useAuth();
  const { showToast } = useToast();

  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('normal');

  const [loadingHubs, setLoadingHubs] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  useEffect(() => {
    const fetchHubs = async () => {
      try {
        const response = await fetch(`${API_URL}/api/v1/hubs`);
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || 'Failed to load hubs');
        }
        setHubs(data.hubs);

        const firstOperational = data.hubs.find((hub) => hub.isOperational);
        if (firstOperational) {
          setOriginHubId(firstOperational._id);
        } else if (data.hubs.length > 0) {
          setOriginHubId(data.hubs[0]._id);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingHubs(false);
      }
    };

    fetchHubs();
  }, []);

  const breakdown = calculateChargeBreakdown(weightKg, serviceType);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedParcel(null);
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to book parcel');
      }

      setBookedParcel(data.parcel);
      showToast(
        `Parcel ${data.parcel.trackingId} booked successfully!`,
        'success'
      );
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('normal');
    } catch (err) {
      setError(err.message);
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page-enter">
      {/* Top Banner */}
      <section className="dashboard-banner">
        <div>
          <h1>Book Your Parcel</h1>
          <p>Ship anything, anywhere with SwiftParcel.</p>
        </div>
        <BookingHeroIllustration />
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      {bookedParcel && (
        <div className="alert alert-success">
          <CheckCircleIcon size={20} />
          <span>
            <strong>Parcel Booked!</strong> Tracking ID:{' '}
            <code>{bookedParcel.trackingId}</code> — Charge: ₹
            {bookedParcel.charge}.{' '}
            <Link
              to="/my-parcels"
              style={{ color: '#065f46', fontWeight: 700 }}
            >
              Track in My Parcels →
            </Link>
          </span>
        </div>
      )}

      {/* Two-column Booking Dashboard */}
      <div className="booking-layout">
        {/* Left: Booking Form */}
        <section className="card">
          <h2 className="section-title">
            <PackageIcon size={20} />
            Shipment Details
          </h2>

          {loadingHubs ? (
            <div className="skeleton-card" style={{ height: '320px' }} />
          ) : (
            <form onSubmit={handleSubmit} className="form">
              <div className="form-group">
                <label htmlFor="origin-hub">Origin Hub</label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <BuildingIcon />
                  </span>
                  <select
                    id="origin-hub"
                    className="input-control"
                    value={originHubId}
                    onChange={(e) => setOriginHubId(e.target.value)}
                    required
                  >
                    {hubs.map((hub) => (
                      <option key={hub._id} value={hub._id}>
                        {hub.name} — {hub.city} ({hub.pincode}){' '}
                        {hub.isOperational ? '[Operational]' : '[Closed]'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="destination-city">Destination City</label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <MapPinIcon />
                  </span>
                  <input
                    id="destination-city"
                    type="text"
                    className="input-control"
                    value={destinationCity}
                    onChange={(e) => setDestinationCity(e.target.value)}
                    placeholder="e.g. Mumbai, Delhi, Bengaluru"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="parcel-weight">Parcel Weight (kg)</label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <WeightIcon />
                  </span>
                  <input
                    id="parcel-weight"
                    type="number"
                    step="0.1"
                    min="0.1"
                    className="input-control"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Select Delivery Service</label>
                <div className="service-cards-grid">
                  <button
                    type="button"
                    className={`service-option ${
                      serviceType === 'normal' ? 'selected' : ''
                    }`}
                    onClick={() => setServiceType('normal')}
                  >
                    <div className="service-option-top">
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                        }}
                      >
                        <TruckIcon size={17} />
                        Standard
                      </span>
                      <span className="service-multiplier">1.0x Base</span>
                    </div>
                    <p>Reliable 2–4 day hub-to-door delivery</p>
                  </button>

                  <button
                    type="button"
                    className={`service-option express ${
                      serviceType === 'express' ? 'selected' : ''
                    }`}
                    onClick={() => setServiceType('express')}
                  >
                    <div className="service-option-top">
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                        }}
                      >
                        <ZapIcon size={17} />
                        Express
                      </span>
                      <span className="service-multiplier">1.5x Priority</span>
                    </div>
                    <p>Next-day priority dispatch & routing</p>
                  </button>
                </div>
              </div>

              <div className="live-estimate-banner">
                <span>Live Estimated Charge</span>
                <strong>₹{breakdown.total}</strong>
              </div>

              <button
                type="submit"
                className="btn btn-accent"
                disabled={submitting}
              >
                {submitting ? 'Booking Parcel...' : 'Book Parcel Now'}
              </button>
            </form>
          )}
        </section>

        {/* Right: Price Breakdown & Delivery Info */}
        <aside className="sidebar-stack">
          <div className="card">
            <h3 className="section-title">Price Breakdown</h3>
            <div className="breakdown-row">
              <span>Base Handling Fee</span>
              <strong>₹{breakdown.base}</strong>
            </div>
            <div className="breakdown-row">
              <span>Weight Charge ({Number(weightKg) || 0} kg × ₹20)</span>
              <strong>₹{breakdown.weightFee}</strong>
            </div>
            <div className="breakdown-row">
              <span>
                Express Priority Surcharge (
                {serviceType === 'express' ? '+50%' : 'None'})
              </span>
              <strong>₹{breakdown.expressFee}</strong>
            </div>
            <div className="breakdown-total">
              <span>Estimated Total</span>
              <span>₹{breakdown.total}</span>
            </div>
          </div>

          <div className="card">
            <h3 className="section-title">Delivery Information</h3>

            <div className="info-item">
              <span style={{ color: '#2563EB', marginTop: '2px' }}>
                <ClockIcon size={20} />
              </span>
              <div>
                <h4>Standard Delivery</h4>
                <p>
                  Formula: ₹50 + (₹20 × weight in kg). Economical shipping with
                  full hub-to-door tracking in 2–4 business days.
                </p>
              </div>
            </div>

            <div className="info-item">
              <span style={{ color: '#FF9F43', marginTop: '2px' }}>
                <ZapIcon size={20} />
              </span>
              <div>
                <h4>Express Delivery</h4>
                <p>
                  Formula: (₹50 + ₹20 × weight) × 1.5. Priority handling,
                  fastest hub clearance, and dedicated EXPRESS badge.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default BookParcelPage;
