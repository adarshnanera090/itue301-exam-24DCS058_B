const parcelEvents = require('../events/parcelEvents');

// Listen for 'parcel-booked' events and simulate async SMS notification
parcelEvents.on('parcel-booked', ({ trackingId, destinationCity, email }) => {
  console.log(
    `[Notification] Starting SMS notification for parcel ${trackingId} to ${destinationCity} (customer: ${email})`
  );

  // Simulate a 2-second SMS gateway delay without blocking the HTTP response
  setTimeout(() => {
    console.log(
      `[Notification] SMS notification completed for parcel ${trackingId} (${email})`
    );
  }, 2000);
});
