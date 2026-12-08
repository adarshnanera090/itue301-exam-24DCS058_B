import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { API_URL, useAuth } from '../context/AuthContext';

const STATUS_OPTIONS = [
  'all',
  'booked',
  'picked_up',
  'in_transit',
  'out_for_delivery',
  'delivered',
  'cancelled',
];

function MyParcelsPage() {
  const { token } = useAuth();

  const [parcels, setParcels] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  useEffect(() => {
    const fetchMyParcels = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`${API_URL}/api/v1/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || 'Failed to fetch parcels');
        }
        setParcels(data.parcels);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMyParcels();
  }, [token]);

  // Cancel parcel and update local state without reloading the page
  const handleCancelParcel = async (parcelId) => {
    setError('');
    setActionMessage('');
    try {
      const response = await fetch(
        `${API_URL}/api/v1/parcels/${parcelId}/cancel`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to cancel parcel');
      }

      setParcels((prev) =>
        prev.map((parcel) => (parcel._id === parcelId ? data.parcel : parcel))
      );
      setActionMessage(`Parcel ${data.parcel.trackingId} cancelled.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredParcels =
    statusFilter === 'all'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h2>My Parcels</h2>
          <p className="subtitle">Track status or cancel booked shipments.</p>
        </div>

        <div className="filter-bar">
          <label htmlFor="status-filter">Filter by Status:</label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status === 'all'
                  ? 'All Parcels'
                  : status.replace(/_/g, ' ').toUpperCase()}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {actionMessage && (
        <div className="alert alert-success">{actionMessage}</div>
      )}

      {loading ? (
        <div className="card info-text">Loading your parcels...</div>
      ) : filteredParcels.length === 0 ? (
        <div className="card empty-state">
          <p>No parcels found for this filter.</p>
          <Link to="/book" className="btn btn-primary btn-sm">
            Book a Parcel
          </Link>
        </div>
      ) : (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              parcel={parcel}
              onCancel={handleCancelParcel}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default MyParcelsPage;
