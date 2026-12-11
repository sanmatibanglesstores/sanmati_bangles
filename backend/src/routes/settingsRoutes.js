const express = require('express');
const { getSettings, updateSettings } = require('../controllers/settingsController');
const { settingsValidator } = require('../validators/settingsValidator');
const validate = require('../middleware/validateMiddleware');
const protect = require('../middleware/authMiddleware');
const adminOnly = require('../middleware/adminMiddleware');

const router = express.Router();

router.get('/', getSettings);
router.put('/', protect, adminOnly, settingsValidator, validate, updateSettings);

module.exports = router;
