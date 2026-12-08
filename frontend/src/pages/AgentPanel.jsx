import { useCallback, useEffect, useState } from 'react';
import {
  BuildingIcon,
  CheckCircleIcon,
  ClockIcon,
  PackageIcon,
  RefreshIcon,
  SearchIcon,
  TruckIcon,
  ZapIcon,
} from '../components/Icons';
import ParcelCard from '../components/ParcelCard';
import { API_URL, useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const NEXT_STATUS_MAP = {
  booked: 'picked_up',
  picked_up: 'in_transit',
  in_transit: 'out_for_delivery',
  out_for_delivery: 'delivered',
};

const formatStatus = (status) => status.replace(/_/g, ' ').toUpperCase();

function AgentPanel() {
  const { user, token } = useAuth();
  const { showToast } = useToast();

  const [hubs, setHubs] = useState([]);
  const [parcels, setParcels] = useState([]);
  const [cacheStatus, setCacheStatus] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchAgentData = useCallback(
    async (isManualRefresh = false) => {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError('');

      try {
        const [hubsRes, parcelsRes] = await Promise.all([
          fetch(`${API_URL}/api/v1/hubs`),
          fetch(`${API_URL}/api/v1/parcels`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const xCache = hubsRes.headers.get('X-Cache');
        if (xCache) setCacheStatus(xCache);

        const hubsData = await hubsRes.json();
        const parcelsData = await parcelsRes.json();

        if (!hubsRes.ok) {
          throw new Error(hubsData.message || 'Failed to load hubs');
        }
        if (!parcelsRes.ok) {
          throw new Error(parcelsData.message || 'Failed to load parcels');
        }

        setHubs(hubsData.hubs);
        setParcels(parcelsData.parcels);
        if (isManualRefresh) {
          showToast('Agent dashboard data refreshed.', 'info');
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
    fetchAgentData(false);
  }, [fetchAgentData]);

  const handleToggleHub = async (hub) => {
    setError('');
    try {
      const response = await fetch(`${API_URL}/api/v1/hubs/${hub._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isOperational: !hub.isOperational }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update hub');
      }

      setHubs((prev) =>
        prev.map((item) => (item._id === hub._id ? data.hub : item))
      );
      setCacheStatus('CLEARED');
      showToast(
        `${data.hub.name} is now ${
          data.hub.isOperational ? 'Operational' : 'Closed'
        }.`,
        'success'
      );
    } catch (err) {
      setError(err.message);
      showToast(err.message, 'error');
    }
  };

  const handleAdvanceStatus = async (parcel) => {
    const nextStatus = NEXT_STATUS_MAP[parcel.status];
    if (!nextStatus) return;

    setError('');
    try {
      const response = await fetch(
        `${API_URL}/api/v1/parcels/${parcel._id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: nextStatus }),
        }
      );

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update parcel status');
      }

      setParcels((prev) =>
        prev.map((item) => (item._id === parcel._id ? data.parcel : item))
      );
      showToast(
        `${data.parcel.trackingId} updated to ${formatStatus(nextStatus)}.`,
        'success'
      );
    } catch (err) {
      setError(err.message);
      showToast(err.message, 'error');
    }
  };

  // Agent KPI statistics
  const totalCount = parcels.length;
  const pendingCount = parcels.filter((p) =>
    ['booked', 'picked_up'].includes(p.status)
  ).length;
  const inTransitCount = parcels.filter((p) =>
    ['in_transit', 'out_for_delivery'].includes(p.status)
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;

  const filteredParcels = parcels.filter((parcel) => {
    const matchesStatus =
      statusFilter === 'all' || parcel.status === statusFilter;
    const matchesSearch = parcel.trackingId
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());
    return matchesStatus && matchesSearch;
  });

  if (loading) {
    return (
      <div className="container">
        <div className="stats-grid">
          <div className="skeleton-card" style={{ height: '100px' }} />
          <div className="skeleton-card" style={{ height: '100px' }} />
          <div className="skeleton-card" style={{ height: '100px' }} />
          <div className="skeleton-card" style={{ height: '100px' }} />
        </div>
        <div className="skeleton-card" style={{ height: '260px' }} />
      </div>
    );
  }

  return (
    <div className="container page-enter">
      {/* Welcome Header */}
      <section className="dashboard-banner">
        <div>
          <h1>Agent Operations Dashboard</h1>
          <p>
            Welcome, <strong>{user?.name}</strong>! Manage courier hub status
            and advance active parcel deliveries.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          {cacheStatus && (
            <span
              className="badge"
              style={{
                background: 'rgba(255,255,255,0.16)',
                color: '#fde68a',
                padding: '0.45rem 0.85rem',
                fontSize: '0.78rem',
              }}
            >
              Hubs X-Cache: {cacheStatus}
            </span>
          )}
          <button
            type="button"
            className="btn btn-accent btn-sm"
            onClick={() => fetchAgentData(true)}
            disabled={refreshing}
          >
            <RefreshIcon size={16} className={refreshing ? 'spin-icon' : ''} />
            {refreshing ? 'Refreshing...' : 'Refresh Data'}
          </button>
        </div>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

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
            <div className="stat-value">{pendingCount}</div>
            <div className="stat-label">Pending Parcels</div>
          </div>
        </div>

        <div className="stat-card stat-orange">
          <div className="stat-icon">
            <TruckIcon size={24} />
          </div>
          <div>
            <div className="stat-value">{inTransitCount}</div>
            <div className="stat-label">In-Transit Parcels</div>
          </div>
        </div>

        <div className="stat-card stat-green">
          <div className="stat-icon">
            <CheckCircleIcon size={24} />
          </div>
          <div>
            <div className="stat-value">{deliveredCount}</div>
            <div className="stat-label">Delivered Parcels</div>
          </div>
        </div>
      </section>

      {/* Hub Management Section */}
      <section>
        <h2 className="section-title">
          <BuildingIcon size={20} />
          Courier Hubs ({hubs.length})
        </h2>
        <div className="hub-grid">
          {hubs.map((hub) => (
            <div key={hub._id} className="card hub-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '0.5rem',
                }}
              >
                <strong style={{ color: '#142B55' }}>{hub.name}</strong>
                <span
                  className={`badge ${
                    hub.isOperational ? 'status-delivered' : 'status-cancelled'
                  }`}
                >
                  {hub.isOperational ? 'Operational' : 'Closed'}
                </span>
              </div>
              <p style={{ fontSize: '0.88rem', color: '#64748b' }}>
                {hub.city} — {hub.pincode}
              </p>
              <button
                type="button"
                onClick={() => handleToggleHub(hub)}
                className="btn btn-outline btn-sm"
                style={{ marginTop: 'auto' }}
              >
                Mark {hub.isOperational ? 'Closed' : 'Operational'}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Parcel Status Update Section */}
      <section>
        <h2 className="section-title">
          <TruckIcon size={20} />
          Parcel Status Management
        </h2>

        <div className="toolbar-card">
          <div className="input-wrapper search-box">
            <span className="input-icon">
              <SearchIcon />
            </span>
            <input
              type="text"
              className="input-control"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search parcel by Tracking ID..."
            />
          </div>

          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="booked">BOOKED</option>
            <option value="picked_up">PICKED UP</option>
            <option value="in_transit">IN TRANSIT</option>
            <option value="out_for_delivery">OUT FOR DELIVERY</option>
            <option value="delivered">DELIVERED</option>
            <option value="cancelled">CANCELLED</option>
          </select>
        </div>

        {filteredParcels.length === 0 ? (
          <div className="card empty-state">
            <div className="empty-icon">
              <PackageIcon size={28} />
            </div>
            <h3>No parcels to display</h3>
            <p style={{ color: '#64748b' }}>
              Try adjusting your search or wait for customers to book parcels.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Operations Table */}
            <div className="card table-card desktop-only-table">
              <div className="table-responsive">
                <table className="ops-table">
                  <thead>
                    <tr>
                      <th>Tracking ID</th>
                      <th>Customer</th>
                      <th>Route</th>
                      <th>Weight / Service</th>
                      <th>Charge</th>
                      <th>Status</th>
                      <th>Next Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredParcels.map((parcel) => {
                      const nextStatus = NEXT_STATUS_MAP[parcel.status];
                      return (
                        <tr key={parcel._id}>
                          <td>
                            <span className="tracking-id">
                              {parcel.trackingId}
                            </span>
                          </td>
                          <td>
                            <div style={{ fontWeight: 600 }}>
                              {parcel.customerId?.name || 'Customer'}
                            </div>
                            <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                              {parcel.customerId?.email || ''}
                            </div>
                          </td>
                          <td>
                            <strong>{parcel.originHubId?.city || 'Hub'}</strong>{' '}
                            → <strong>{parcel.destinationCity}</strong>
                          </td>
                          <td>
                            <div>{parcel.weightKg} kg</div>
                            {parcel.serviceType === 'express' ? (
                              <span className="badge badge-express">
                                <ZapIcon size={10} />
                                EXPRESS
                              </span>
                            ) : (
                              <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                                Standard
                              </span>
                            )}
                          </td>
                          <td>
                            <strong>₹{parcel.charge}</strong>
                          </td>
                          <td>
                            <span className={`badge status-${parcel.status}`}>
                              {formatStatus(parcel.status)}
                            </span>
                          </td>
                          <td>
                            {nextStatus ? (
                              <button
                                type="button"
                                onClick={() => handleAdvanceStatus(parcel)}
                                className="btn btn-primary btn-sm"
                              >
                                Move to {formatStatus(nextStatus)}
                              </button>
                            ) : (
                              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                                Final Stage
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Card List */}
            <div className="parcel-grid mobile-only-cards">
              {filteredParcels.map((parcel) => {
                const nextStatus = NEXT_STATUS_MAP[parcel.status];
                return (
                  <ParcelCard
                    key={parcel._id}
                    parcel={parcel}
                    actionButton={
                      nextStatus && (
                        <button
                          type="button"
                          onClick={() => handleAdvanceStatus(parcel)}
                          className="btn btn-primary btn-sm"
                        >
                          Move to {formatStatus(nextStatus)}
                        </button>
                      )
                    }
                  />
                );
              })}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default AgentPanel;
