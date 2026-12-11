const jwt = require('jsonwebtoken');
const env = require('../config/env');

/**
 * Generates a signed JWT access token for a user.
 */
const generateToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
};

module.exports = generateToken;
