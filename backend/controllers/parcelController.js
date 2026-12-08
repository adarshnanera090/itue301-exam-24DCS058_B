const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const parcelEvents = require('../events/parcelEvents');

// Allowed forward-only status progression
const STATUS_FLOW = [
  'booked',
  'picked_up',
  'in_transit',
  'out_for_delivery',
  'delivered',
];

// Calculate parcel charge based on weight and service type
const calculateCharge = (weightKg, serviceType) => {
  const baseCharge = 50 + 20 * weightKg;
  const finalCharge = serviceType === 'express' ? baseCharge * 1.5 : baseCharge;
  return Math.round(finalCharge);
};

// Generate a readable unique tracking ID
const generateTrackingId = () => {
  const timestampPart = Date.now().toString(36).toUpperCase();
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `SWP-${timestampPart}-${randomPart}`;
};

// POST /api/v1/parcels
const bookParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    // Verify origin hub exists and is currently operational
    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(404).json({ message: 'Origin hub not found.' });
    }
    if (!hub.isOperational) {
      return res.status(400).json({
        message: `Origin hub "${hub.name}" is currently not operational.`,
      });
    }

    const charge = calculateCharge(weightKg, serviceType);
    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId,
      destinationCity,
      weightKg,
      serviceType,
      charge,
      status: 'booked',
    });

    await parcel.populate('originHubId', 'name city pincode');

    // Emit event asynchronously; API response does not wait for listener delay
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: req.user.email,
    });

    res.status(201).json({
      message: 'Parcel booked successfully.',
      parcel,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/parcels/my
const getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate('originHubId', 'name city pincode')
      .sort({ createdAt: -1 });

    res.status(200).json({ parcels });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/parcels (Agent only)
const getAllParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find()
      .populate('originHubId', 'name city pincode')
      .populate('customerId', 'name email phone')
      .sort({ createdAt: -1 });

    res.status(200).json({ parcels });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/v1/parcels/:id/cancel
const cancelParcel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found.' });
    }

    // Customers can only cancel their own parcels
    if (
      req.user.role !== 'agent' &&
      parcel.customerId.toString() !== req.user.id
    ) {
      return res.status(403).json({
        message: 'You are not allowed to cancel this parcel.',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        message: 'Only booked parcels can be cancelled.',
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city pincode');

    res.status(200).json({
      message: 'Parcel cancelled successfully.',
      parcel,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/v1/parcels/:id/status (Agent only)
const updateParcelStatus = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found.' });
    }

    if (parcel.status === 'cancelled' || parcel.status === 'delivered') {
      return res.status(400).json({
        message: `Cannot update status of a ${parcel.status} parcel.`,
      });
    }

    const currentIndex = STATUS_FLOW.indexOf(parcel.status);
    const nextAllowedStatus = STATUS_FLOW[currentIndex + 1];

    // Enforce single-step forward progression
    const requestedStatus = req.body.status || nextAllowedStatus;
    if (requestedStatus !== nextAllowedStatus) {
      return res.status(400).json({
        message: `Invalid status transition from "${parcel.status}". Next allowed status is "${nextAllowedStatus}".`,
      });
    }

    parcel.status = nextAllowedStatus;
    await parcel.save();
    await parcel.populate('originHubId', 'name city pincode');
    await parcel.populate('customerId', 'name email phone');

    res.status(200).json({
      message: 'Parcel status updated successfully.',
      parcel,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  bookParcel,
  getMyParcels,
  getAllParcels,
  cancelParcel,
  updateParcelStatus,
};
