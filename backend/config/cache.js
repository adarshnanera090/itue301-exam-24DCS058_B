const NodeCache = require('node-cache');

// Cache hubs for 60 seconds (TTL = 60s)
const hubCache = new NodeCache({ stdTTL: 60 });

module.exports = hubCache;
