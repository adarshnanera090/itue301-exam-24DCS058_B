import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { API_URL, useAuth } from '../context/AuthContext';

// Calculate estimated charge dynamically using the exam formula
const calculateEstimatedCharge = (weightKg, serviceType) => {
  const weight = Number(weightKg);
  if (!weight || weight <= 0) return 0;

  const normalCharge = 50 + 20 * weight;
  const finalCharge =
    serviceType === 'express' ? normalCharge * 1.5 : normalCharge;
  return Math.round(finalCharge);
};

function BookParcelPage() {
  const { token } = useAuth();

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

        // Pre-select the first operational hub if available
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

  const estimatedCharge = calculateEstimatedCharge(weightKg, serviceType);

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
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('normal');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container narrow-container">
      <div className="card">
        <h2>Book a Parcel</h2>
        <p className="subtitle">
          Select an operational origin hub and enter shipment details.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        {bookedParcel && (
          <div className="alert alert-success">
            <strong>Parcel Booked!</strong> Tracking ID:{' '}
            <code>{bookedParcel.trackingId}</code> | Charge: ₹
            {bookedParcel.charge}.{' '}
            <Link to="/my-parcels" className="inline-link">
              View My Parcels
            </Link>
          </div>
        )}

        {loadingHubs ? (
          <p className="info-text">Loading courier hubs...</p>
        ) : (
          <form onSubmit={handleSubmit} className="form">
            <div className="form-group">
              <label>Origin Hub</label>
              <select
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                required
              >
                {hubs.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} - {hub.city} ({hub.pincode}){' '}
                    {hub.isOperational ? '[Operational]' : '[Closed]'}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Destination City</label>
              <input
                type="text"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                placeholder="e.g. Mumbai"
                required
              />
            </div>

            <div className="form-group">
              <label>Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Service Type</label>
              <select
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                <option value="normal">Normal Delivery</option>
                <option value="express">Express Delivery (1.5x)</option>
              </select>
            </div>

            <div className="estimate-box">
              <span>Estimated Charge:</span>
              <strong>₹{estimatedCharge}</strong>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default BookParcelPage;
