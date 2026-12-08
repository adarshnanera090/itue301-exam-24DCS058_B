const EventEmitter = require('events');

// Custom EventEmitter instance for parcel lifecycle events
class ParcelEmitter extends EventEmitter {}

const parcelEvents = new ParcelEmitter();

module.exports = parcelEvents;
