const dotenv = require('dotenv');

dotenv.config();

const env = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/avani_jewellers',
  jwtSecret: process.env.JWT_SECRET || 'avani_dev_secret_change_in_prod',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '30d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
  adminSeed: {
    name: process.env.ADMIN_NAME || 'Rohit Jain',
    phone: process.env.ADMIN_PHONE || '9424565963',
    email: process.env.ADMIN_EMAIL || 'admin@avanijewellers.in',
    password: process.env.ADMIN_PASSWORD || 'Admin@12345',
  },
};

module.exports = env;
