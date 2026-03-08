const express = require('express');
const { body } = require('express-validator');
const {
  addComment,
  getTaskComments,
  updateComment,
  deleteComment,
} = require('../controllers/comment.controller');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validator');

const router = express.Router();

// All routes are protected
router.use(protect);

// Validation rules
const commentValidation = [
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Comment content is required')
    .isLength({ max: 1000 })
    .withMessage('Comment cannot exceed 1000 characters'),
  body('taskId')
    .notEmpty()
    .withMessage('Task ID is required')
    .isMongoId()
    .withMessage('Please provide a valid task ID'),
  body('parentCommentId')
    .optional()
    .isMongoId()
    .withMessage('Please provide a valid parent comment ID'),
];

const updateCommentValidation = [
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Comment content is required')
    .isLength({ max: 1000 })
    .withMessage('Comment cannot exceed 1000 characters'),
];

// Routes
router.post('/', commentValidation, validate, addComment);
router.get('/task/:taskId', getTaskComments);
router.put('/:id', updateCommentValidation, validate, updateComment);
router.delete('/:id', deleteComment);

module.exports = router;
