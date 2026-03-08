const express = require('express');
const { body } = require('express-validator');
const {
  createTeam,
  getTeams,
  getTeam,
  updateTeam,
  deleteTeam,
  inviteToTeam,
  acceptInvitation,
  removeMember,
  leaveTeam,
} = require('../controllers/team.controller');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validator');

const router = express.Router();

// All routes are protected
router.use(protect);

// Validation rules
const createTeamValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Team name is required')
    .isLength({ max: 100 })
    .withMessage('Name cannot exceed 100 characters'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
];

const updateTeamValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Name cannot exceed 100 characters'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
];

const inviteValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
];

// Routes
router.post('/', createTeamValidation, validate, createTeam);
router.get('/', getTeams);
router.get('/:id', getTeam);
router.put('/:id', updateTeamValidation, validate, updateTeam);
router.delete('/:id', deleteTeam);
router.post('/:id/invite', inviteValidation, validate, inviteToTeam);
router.post('/:id/accept-invitation', acceptInvitation);
router.delete('/:id/members/:userId', removeMember);
router.post('/:id/leave', leaveTeam);

module.exports = router;
