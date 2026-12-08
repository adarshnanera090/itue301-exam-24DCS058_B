// Format status text like "out_for_delivery" -> "OUT FOR DELIVERY"
const formatStatus = (status) => status.replace(/_/g, ' ').toUpperCase();

function ParcelCard({ parcel, onCancel, actionButton }) {
  const originText = parcel.originHubId
    ? `${parcel.originHubId.name} (${parcel.originHubId.city})`
    : 'N/A';

  return (
    <div className="card parcel-card">
      <div className="parcel-card-header">
        <div>
          <span className="tracking-id">{parcel.trackingId}</span>
          {parcel.serviceType === 'express' && (
            <span className="badge badge-express">EXPRESS</span>
          )}
        </div>
        <span className={`badge status-${parcel.status}`}>
          {formatStatus(parcel.status)}
        </span>
      </div>

      <div className="parcel-details">
        <p>
          <strong>Origin Hub:</strong> {originText}
        </p>
        <p>
          <strong>Destination:</strong> {parcel.destinationCity}
        </p>
        <p>
          <strong>Weight:</strong> {parcel.weightKg} kg
        </p>
        <p>
          <strong>Service:</strong> {parcel.serviceType.toUpperCase()}
        </p>
        <p>
          <strong>Charge:</strong> ₹{parcel.charge}
        </p>
        <p>
          <strong>Booked On:</strong>{' '}
          {new Date(parcel.createdAt).toLocaleString()}
        </p>
        {parcel.customerId && parcel.customerId.name && (
          <p>
            <strong>Customer:</strong> {parcel.customerId.name} (
            {parcel.customerId.email})
          </p>
        )}
      </div>

      <div className="parcel-actions">
        {/* Show Cancel button only for parcels in 'booked' status */}
        {parcel.status === 'booked' && onCancel && (
          <button
            onClick={() => onCancel(parcel._id)}
            className="btn btn-danger btn-sm"
          >
            Cancel Parcel
          </button>
        )}
        {actionButton}
      </div>
    </div>
  );
}

export default ParcelCard;
