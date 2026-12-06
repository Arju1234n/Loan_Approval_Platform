const mongoose = require('mongoose');
const { getEnvConfig } = require('./env');

const connectDB = async (uriOverride) => {
  const { mongoUri } = getEnvConfig();
  const uri = uriOverride || mongoUri;

  if (!uri) {
    console.error('✗ MongoDB Error: MONGODB_URI is not configured.');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`✓ MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`✗ MongoDB Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
