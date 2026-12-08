import { useEffect, useState } from 'react';
import ParcelCard from '../components/ParcelCard';
import { API_URL, useAuth } from '../context/AuthContext';

const NEXT_STATUS_MAP = {
  booked: 'picked_up',
  picked_up: 'in_transit',
  in_transit: 'out_for_delivery',
  out_for_delivery: 'delivered',
};

function AgentPanel() {
  const { token } = useAuth();

  const [hubs, setHubs] = useState([]);
  const [parcels, setParcels] = useState([]);
  const [cacheStatus, setCacheStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const fetchAgentData = async () => {
    setLoading(true);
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
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgentData();
  }, [token]);

  const handleToggleHub = async (hub) => {
    setError('');
    setMessage('');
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
      setMessage(
        `Hub "${data.hub.name}" marked as ${
          data.hub.isOperational ? 'Operational' : 'Non-Operational'
        } (cache cleared).`
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAdvanceStatus = async (parcel) => {
    const nextStatus = NEXT_STATUS_MAP[parcel.status];
    if (!nextStatus) return;

    setError('');
    setMessage('');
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
      setMessage(
        `Parcel ${data.parcel.trackingId} moved to ${nextStatus
          .replace(/_/g, ' ')
          .toUpperCase()}.`
      );
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="card info-text">Loading Agent Operations Panel...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h2>Agent Operations Panel</h2>
          <p className="subtitle">
            Manage courier hubs and advance parcel delivery stages.
          </p>
        </div>
        {cacheStatus && (
          <span className="badge badge-cache">
            Hubs X-Cache: {cacheStatus}
          </span>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <section className="panel-section">
        <h3>Courier Hubs</h3>
        <div className="hub-grid">
          {hubs.map((hub) => (
            <div key={hub._id} className="card hub-card">
              <div className="hub-card-header">
                <strong>{hub.name}</strong>
                <span
                  className={`badge ${
                    hub.isOperational ? 'status-delivered' : 'status-cancelled'
                  }`}
                >
                  {hub.isOperational ? 'OPERATIONAL' : 'CLOSED'}
                </span>
              </div>
              <p>
                {hub.city} - {hub.pincode}
              </p>
              <button
                onClick={() => handleToggleHub(hub)}
                className="btn btn-outline btn-sm"
              >
                Set {hub.isOperational ? 'Non-Operational' : 'Operational'}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="panel-section">
        <h3>All Customer Parcels ({parcels.length})</h3>
        {parcels.length === 0 ? (
          <div className="card info-text">No parcels booked yet.</div>
        ) : (
          <div className="parcel-grid">
            {parcels.map((parcel) => {
              const nextStatus = NEXT_STATUS_MAP[parcel.status];
              return (
                <ParcelCard
                  key={parcel._id}
                  parcel={parcel}
                  actionButton={
                    nextStatus && (
                      <button
                        onClick={() => handleAdvanceStatus(parcel)}
                        className="btn btn-primary btn-sm"
                      >
                        Move to {nextStatus.replace(/_/g, ' ').toUpperCase()}
                      </button>
                    )
                  }
                />
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default AgentPanel;
