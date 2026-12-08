const mongoose = require('mongoose');

// Validate parcel booking request body before reaching the controller
const validateParcel = (req, res, next) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;

  if (!originHubId || !mongoose.Types.ObjectId.isValid(originHubId)) {
    return res.status(400).json({ message: 'Valid originHubId is required.' });
  }

  if (!destinationCity || typeof destinationCity !== 'string' || !destinationCity.trim()) {
    return res.status(400).json({ message: 'Destination city is required.' });
  }

  const weight = Number(weightKg);
  if (Number.isNaN(weight) || weight <= 0) {
    return res.status(400).json({ message: 'Weight must be a positive number.' });
  }

  const normalizedService = serviceType ? String(serviceType).toLowerCase() : 'normal';
  if (!['normal', 'express'].includes(normalizedService)) {
    return res.status(400).json({
      message: 'serviceType must be either "normal" or "express".',
    });
  }

  // Store clean values back on req.body for the controller
  req.body.destinationCity = destinationCity.trim();
  req.body.weightKg = weight;
  req.body.serviceType = normalizedService;

  next();
};

module.exports = validateParcel;
