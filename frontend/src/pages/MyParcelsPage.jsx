import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircleIcon,
  ClockIcon,
  PackageIcon,
  PlusIcon,
  RefreshIcon,
  SearchIcon,
  TruckIcon,
} from '../components/Icons';
import ParcelCard from '../components/ParcelCard';
import { API_URL, useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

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
  const { user, token } = useAuth();
  const { showToast } = useToast();

  const [parcels, setParcels] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchMyParcels = useCallback(
    async (isManualRefresh = false) => {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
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
        if (isManualRefresh) {
          showToast('Shipments refreshed.', 'info');
        }
      } catch (err) {
        setError(err.message);
        if (isManualRefresh) {
          showToast(err.message, 'error');
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token, showToast]
  );

  useEffect(() => {
    fetchMyParcels(false);
  }, [fetchMyParcels]);

  // Cancel parcel and update state without reloading the page
  const handleCancelParcel = async (parcelId) => {
    setError('');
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
      showToast(
        `Parcel ${data.parcel.trackingId} has been cancelled.`,
        'success'
      );
    } catch (err) {
      setError(err.message);
      showToast(err.message, 'error');
    }
  };

  // Dynamic statistics from backend parcels
  const totalCount = parcels.length;
  const bookedCount = parcels.filter((p) => p.status === 'booked').length;
  const inTransitCount = parcels.filter((p) =>
    ['picked_up', 'in_transit', 'out_for_delivery'].includes(p.status)
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;

  // Search by tracking ID + filter by status
  const filteredParcels = parcels.filter((parcel) => {
    const matchesStatus =
      statusFilter === 'all' || parcel.status === statusFilter;
    const matchesSearch = parcel.trackingId
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="container page-enter">
      {/* Header Banner */}
      <section className="dashboard-banner">
        <div>
          <h1>My Shipments</h1>
          <p>
            Welcome back, <strong>{user?.name}</strong>! Monitor live courier
            status and manage your deliveries.
          </p>
        </div>
        <Link to="/book" className="btn btn-accent">
          <PlusIcon size={18} />
          Book New Parcel
        </Link>
      </section>

      {/* 4 Statistics Cards */}
      <section className="stats-grid">
        <div className="stat-card stat-blue">
          <div className="stat-icon">
            <PackageIcon size={24} />
          </div>
          <div>
            <div className="stat-value">{totalCount}</div>
            <div className="stat-label">Total Parcels</div>
          </div>
        </div>

        <div className="stat-card stat-indigo">
          <div className="stat-icon">
            <ClockIcon size={24} />
          </div>
          <div>
            <div className="stat-value">{bookedCount}</div>
            <div className="stat-label">Booked Parcels</div>
          </div>
        </div>

        <div className="stat-card stat-orange">
          <div className="stat-icon">
            <TruckIcon size={24} />
          </div>
          <div>
            <div className="stat-value">{inTransitCount}</div>
            <div className="stat-label">In Transit</div>
          </div>
        </div>

        <div className="stat-card stat-green">
          <div className="stat-icon">
            <CheckCircleIcon size={24} />
          </div>
          <div>
            <div className="stat-value">{deliveredCount}</div>
            <div className="stat-label">Delivered</div>
          </div>
        </div>
      </section>

      {/* Search & Filter Toolbar */}
      <section className="toolbar-card">
        <div className="input-wrapper search-box">
          <span className="input-icon">
            <SearchIcon />
          </span>
          <input
            type="text"
            className="input-control"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Tracking ID (e.g. SWP-...)"
          />
        </div>

        <div className="toolbar-controls">
          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter parcels by status"
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status === 'all'
                  ? 'All Statuses'
                  : status.replace(/_/g, ' ').toUpperCase()}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => fetchMyParcels(true)}
            disabled={refreshing || loading}
          >
            <RefreshIcon size={16} className={refreshing ? 'spin-icon' : ''} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Loading Skeletons / Empty State / Parcel Cards */}
      {loading ? (
        <div className="parcel-grid">
          <div className="skeleton-card" />
          <div className="skeleton-card" />
          <div className="skeleton-card" />
        </div>
      ) : filteredParcels.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-icon">
            <PackageIcon size={30} />
          </div>
          <h3>No parcels found</h3>
          <p style={{ color: '#64748b', maxWidth: '420px' }}>
            {parcels.length === 0
              ? 'You have not booked any shipments yet. Create your first parcel booking in seconds.'
              : 'No parcels match your current tracking ID search or status filter.'}
          </p>
          {parcels.length === 0 ? (
            <Link to="/book" className="btn btn-primary btn-sm">
              <PlusIcon size={16} />
              Book First Parcel
            </Link>
          ) : (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
              }}
            >
              Clear Filters
            </button>
          )}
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
