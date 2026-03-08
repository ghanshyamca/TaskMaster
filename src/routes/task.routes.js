const express = require('express');
const { body, query } = require('express-validator');
const {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
  uploadAttachment,
} = require('../controllers/task.controller');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validator');
const upload = require('../middleware/upload');

const router = express.Router();

// All routes are protected
router.use(protect);

// Validation rules
const createTaskValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 200 })
    .withMessage('Title cannot exceed 200 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('dueDate')
    .notEmpty()
    .withMessage('Due date is required')
    .isISO8601()
    .withMessage('Please provide a valid date'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Priority must be one of: low, medium, high, urgent'),
  body('assignedTo')
    .optional()
    .isMongoId()
    .withMessage('Please provide a valid user ID'),
  body('team')
    .optional()
    .isMongoId()
    .withMessage('Please provide a valid team ID'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
];

const updateTaskValidation = [
  body('title')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Title cannot exceed 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('dueDate')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid date'),
  body('status')
    .optional()
    .isIn(['open', 'in-progress', 'completed', 'archived'])
    .withMessage('Status must be one of: open, in-progress, completed, archived'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Priority must be one of: low, medium, high, urgent'),
  body('assignedTo')
    .optional()
    .isMongoId()
    .withMessage('Please provide a valid user ID'),
];

const getTasksValidation = [
  query('status')
    .optional()
    .isIn(['open', 'in-progress', 'completed', 'archived'])
    .withMessage('Invalid status'),
  query('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Invalid priority'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
];

// Routes
router.post('/', createTaskValidation, validate, createTask);
router.get('/', getTasksValidation, validate, getTasks);
router.get('/:id', getTask);
router.put('/:id', updateTaskValidation, validate, updateTask);
router.delete('/:id', deleteTask);
router.post('/:id/attachments', upload.single('file'), uploadAttachment);

module.exports = router;
