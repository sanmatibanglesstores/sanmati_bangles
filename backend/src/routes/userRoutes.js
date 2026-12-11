const express = require('express');
const {
  updateProfile,
  addAddress,
  updateAddress,
  deleteAddress,
} = require('../controllers/userController');
const { updateProfileValidator, addressValidator } = require('../validators/userValidator');
const validate = require('../middleware/validateMiddleware');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.put('/profile', updateProfileValidator, validate, updateProfile);
router.post('/addresses', addressValidator, validate, addAddress);
router.put('/addresses/:addressId', addressValidator, validate, updateAddress);
router.delete('/addresses/:addressId', deleteAddress);

module.exports = router;
