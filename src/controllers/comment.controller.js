const Comment = require('../models/Comment');
const Task = require('../models/Task');

/**
 * @desc    Add comment to task
 * @route   POST /api/comments
 * @access  Private
 */
const addComment = async (req, res, next) => {
  try {
    const { content, taskId, parentCommentId } = req.body;

    // Check if task exists
    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // Check if user has access to the task
    const userTeams = req.user.teams.map((t) => t.toString());
    const hasAccess =
      task.creator.toString() === req.user.id ||
      task.assignedTo?.toString() === req.user.id ||
      (task.team && userTeams.includes(task.team.toString()));

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to comment on this task',
      });
    }

    // If parent comment specified, verify it exists and belongs to same task
    if (parentCommentId) {
      const parentComment = await Comment.findById(parentCommentId);
      if (!parentComment || parentComment.task.toString() !== taskId) {
        return res.status(400).json({
          success: false,
          message: 'Invalid parent comment',
        });
      }
    }

    const comment = await Comment.create({
      content,
      task: taskId,
      author: req.user.id,
      parentComment: parentCommentId,
    });

    await comment.populate('author', 'name email');

    res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      data: comment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get comments for a task
 * @route   GET /api/comments/task/:taskId
 * @access  Private
 */
const getTaskComments = async (req, res, next) => {
  try {
    const { taskId } = req.params;

    // Check if task exists and user has access
    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    const userTeams = req.user.teams.map((t) => t.toString());
    const hasAccess =
      task.creator.toString() === req.user.id ||
      task.assignedTo?.toString() === req.user.id ||
      (task.team && userTeams.includes(task.team.toString()));

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view comments on this task',
      });
    }

    const comments = await Comment.find({ task: taskId })
      .populate('author', 'name email')
      .populate('parentComment')
      .sort('createdAt');

    res.status(200).json({
      success: true,
      count: comments.length,
      data: comments,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update comment
 * @route   PUT /api/comments/:id
 * @access  Private
 */
const updateComment = async (req, res, next) => {
  try {
    let comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
      });
    }

    // Only author can update
    if (comment.author.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this comment',
      });
    }

    const { content } = req.body;

    comment.content = content;
    comment.edited = true;
    comment.editedAt = Date.now();

    await comment.save();

    await comment.populate('author', 'name email');

    res.status(200).json({
      success: true,
      message: 'Comment updated successfully',
      data: comment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete comment
 * @route   DELETE /api/comments/:id
 * @access  Private
 */
const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
      });
    }

    // Only author can delete
    if (comment.author.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this comment',
      });
    }

    // Delete all replies to this comment
    await Comment.deleteMany({ parentComment: comment._id });

    await comment.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Comment deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addComment,
  getTaskComments,
  updateComment,
  deleteComment,
};
