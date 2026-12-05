const dns = require('dns');
const mongoose = require('mongoose');

// Some networks block SRV lookups; use public DNS servers for the MongoDB connection
dns.setServers(['8.8.8.8', '1.1.1.1']);

module.exports = async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  }
};