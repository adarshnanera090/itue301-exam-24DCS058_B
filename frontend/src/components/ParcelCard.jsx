import { ArrowRightIcon, XCircleIcon, ZapIcon } from './Icons';

const formatStatus = (status) => status.replace(/_/g, ' ').toUpperCase();

// Map backend parcel status into the 4-stage visual delivery timeline
const TIMELINE_STEPS = [
  { label: 'Booked' },
  { label: 'In Transit' },
  { label: 'Out for Delivery' },
  { label: 'Delivered' },
];

const getTimelineIndex = (status) => {
  switch (status) {
    case 'booked':
    case 'picked_up':
      return 0;
    case 'in_transit':
      return 1;
    case 'out_for_delivery':
      return 2;
    case 'delivered':
      return 3;
    default:
      return -1;
  }
};

function ParcelCard({ parcel, onCancel, actionButton }) {
  const originCity = parcel.originHubId
    ? `${parcel.originHubId.name} (${parcel.originHubId.city})`
    : 'Origin Hub';

  const activeStep = getTimelineIndex(parcel.status);

  return (
    <article className={`card parcel-card accent-${parcel.status}`}>
      <div className="parcel-card-top">
        <div className="tracking-wrap">
          <span className="tracking-id">{parcel.trackingId}</span>
          {parcel.serviceType === 'express' && (
            <span className="badge badge-express">
              <ZapIcon size={11} />
              EXPRESS
            </span>
          )}
        </div>
        <span className={`badge status-${parcel.status}`}>
          {formatStatus(parcel.status)}
        </span>
      </div>

      {/* Origin -> Destination Route */}
      <div className="route-box">
        <div className="route-point">
          <span className="route-label">Origin Hub</span>
          <span className="route-city" title={originCity}>
            {originCity}
          </span>
        </div>
        <span className="route-arrow">
          <ArrowRightIcon size={18} />
        </span>
        <div className="route-point right">
          <span className="route-label">Destination</span>
          <span className="route-city" title={parcel.destinationCity}>
            {parcel.destinationCity}
          </span>
        </div>
      </div>

      {/* Metadata Grid */}
      <div className="parcel-meta-grid">
        <div className="meta-item">
          <span>Weight</span>
          <strong>{parcel.weightKg} kg</strong>
        </div>
        <div className="meta-item">
          <span>Service Type</span>
          <strong>
            {parcel.serviceType === 'express' ? 'Express' : 'Standard'}
          </strong>
        </div>
        <div className="meta-item">
          <span>Booking Date</span>
          <strong>{new Date(parcel.createdAt).toLocaleDateString()}</strong>
        </div>
        <div className="meta-item meta-charge">
          <span>Parcel Charge</span>
          <strong>₹{parcel.charge}</strong>
        </div>
      </div>

      {parcel.customerId && parcel.customerId.name && (
        <div className="meta-item">
          <span>Customer</span>
          <strong>
            {parcel.customerId.name} ({parcel.customerId.email})
          </strong>
        </div>
      )}

      {/* Delivery Progress Timeline */}
      {parcel.status === 'cancelled' ? (
        <div className="cancelled-banner">
          <XCircleIcon size={16} />
          <span>Shipment cancelled before dispatch</span>
        </div>
      ) : (
        <div className="timeline">
          <div className="timeline-track">
            {TIMELINE_STEPS.map((step, index) => {
              const isCompleted = index <= activeStep;
              const isCurrent = index === activeStep;
              return (
                <div
                  key={step.label}
                  className={`timeline-step ${
                    isCompleted ? `done-${index}` : ''
                  } ${isCurrent ? 'active' : ''}`}
                >
                  <div className="timeline-bar" />
                  <span>{step.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {(parcel.status === 'booked' && onCancel) || actionButton ? (
        <div className="parcel-actions">
          {parcel.status === 'booked' && onCancel && (
            <button
              type="button"
              onClick={() => onCancel(parcel._id)}
              className="btn btn-danger-outline btn-sm"
            >
              Cancel Parcel
            </button>
          )}
          {actionButton}
        </div>
      ) : null}
    </article>
  );
}

export default ParcelCard;
