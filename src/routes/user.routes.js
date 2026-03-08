const express = require('express');
const { body } = require('express-validator');
const {
  getUserProfile,
  updateUserProfile,
  searchUsers,
} = require('../controllers/user.controller');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validator');

const router = express.Router();

// All routes are protected
router.use(protect);

// Validation rules
const updateProfileValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Name cannot exceed 50 characters'),
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('bio')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Bio cannot exceed 500 characters'),
  body('newPassword')
    .optional()
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
];

// Routes
router.get('/search', searchUsers);
router.get('/:id', getUserProfile);
router.put('/:id', updateProfileValidation, validate, updateUserProfile);

module.exports = router;
