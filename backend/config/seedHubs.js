const Hub = require('../models/Hub');

// Default hubs seeded when the database has no hubs
const defaultHubs = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Surat Express Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: true,
  },
  {
    name: 'Vadodara Sorting Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Rajkot Regional Hub',
    city: 'Rajkot',
    pincode: '360001',
    isOperational: false,
  },
];

// Seed hubs only if the Hub collection is empty
const seedHubs = async () => {
  const existingCount = await Hub.countDocuments();
  if (existingCount === 0) {
    await Hub.insertMany(defaultHubs);
    console.log(`Seeded ${defaultHubs.length} default courier hubs`);
  }
};

module.exports = seedHubs;
