const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const apiResponse = require('../utils/apiResponse');
const generateToken = require('../utils/generateToken');

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  phone: user.phone,
  email: user.email,
  role: user.role,
  addresses: user.addresses || [],
  createdAt: user.createdAt,
});

/**
 * @desc    Register a new customer account
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = asyncHandler(async (req, res) => {
  const { name, phone, email, password } = req.body;

  const existingUser = await User.findOne({ phone });
  if (existingUser) {
    res.status(409);
    throw new Error('An account with this phone number already exists.');
  }

  const user = await User.create({
    name,
    phone,
    email: email || '',
    password,
    role: 'user',
  });

  const token = generateToken(user._id, user.role);
  return apiResponse(res, 201, 'Registration successful', {
    user: sanitizeUser(user),
    token,
  });
});

/**
 * @desc    Login with phone & password (user or admin)
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
  const { phone, password } = req.body;

  const user = await User.findOne({ phone }).select('+password');
  if (!user) {
    res.status(401);
    throw new Error('Invalid phone number or password.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    res.status(401);
    throw new Error('Invalid phone number or password.');
  }

  const token = generateToken(user._id, user.role);
  return apiResponse(res, 200, 'Login successful', {
    user: sanitizeUser(user),
    token,
  });
});

/**
 * @desc    Get currently logged-in user
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = asyncHandler(async (req, res) => {
  return apiResponse(res, 200, 'User profile fetched', {
    user: sanitizeUser(req.user),
  });
});

module.exports = { register, login, getMe };
