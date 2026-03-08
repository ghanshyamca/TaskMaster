const Task = require('../models/Task');
const Team = require('../models/Team');

/**
 * @desc    Create a new task
 * @route   POST /api/tasks
 * @access  Private
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, dueDate, priority, assignedTo, team, tags } = req.body;

    // If team is specified, verify user is a member
    if (team) {
      const teamDoc = await Team.findById(team);
      if (!teamDoc) {
        return res.status(404).json({
          success: false,
          message: 'Team not found',
        });
      }

      const isMember = teamDoc.members.some(
        (member) => member.user.toString() === req.user.id
      );

      if (!isMember) {
        return res.status(403).json({
          success: false,
          message: 'You must be a team member to create tasks for this team',
        });
      }
    }

    const task = await Task.create({
      title,
      description,
      dueDate,
      priority,
      assignedTo,
      team,
      tags,
      creator: req.user.id,
    });

    await task.populate(['creator', 'assignedTo', 'team'], 'name email');

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all tasks (with filtering, sorting, and searching)
 * @route   GET /api/tasks
 * @access  Private
 */
const getTasks = async (req, res, next) => {
  try {
    const {
      status,
      priority,
      assignedTo,
      team,
      search,
      sortBy = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 10,
    } = req.query;

    // Build query
    const query = {};

    // User should see tasks they created or assigned to them or in their teams
    const userTeams = req.user.teams || [];
    const orConditions = [
      { creator: req.user.id },
      { assignedTo: req.user.id },
    ];
    
    // Only add team condition if user has teams
    if (userTeams.length > 0) {
      orConditions.push({ team: { $in: userTeams } });
    }
    
    query.$or = orConditions;

    // Apply filters
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (assignedTo) query.assignedTo = assignedTo;
    if (team) query.team = team;

    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Sort
    const sortOrder = order === 'asc' ? 1 : -1;
    const sortOptions = { [sortBy]: sortOrder };

    // Execute query
    const tasks = await Task.find(query)
      .populate('creator', 'name email')
      .populate('assignedTo', 'name email')
      .populate('team', 'name')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Task.countDocuments(query);

    res.status(200).json({
      success: true,
      count: tasks.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single task
 * @route   GET /api/tasks/:id
 * @access  Private
 */
const getTask = async (req, res, next) => {
  try {
    // First, get the task without population to check permissions
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // Check if user has access to this task
    const userTeams = (req.user.teams || []).map((t) => t.toString());
    const hasAccess =
      task.creator.toString() === req.user.id ||
      (task.assignedTo && task.assignedTo.toString() === req.user.id) ||
      (task.team && userTeams.includes(task.team.toString()));

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this task',
      });
    }

    // Now populate the task for response
    await task.populate([
      { path: 'creator', select: 'name email' },
      { path: 'assignedTo', select: 'name email' },
      { path: 'team', select: 'name description' },
      { path: 'attachments.uploadedBy', select: 'name email' },
    ]);

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update task
 * @route   PUT /api/tasks/:id
 * @access  Private
 */
const updateTask = async (req, res, next) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // Check if user has permission to update (creator or assignedTo)
    const hasPermission =
      task.creator.toString() === req.user.id ||
      task.assignedTo?.toString() === req.user.id;

    if (!hasPermission) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this task',
      });
    }

    // Update allowed fields
    const allowedUpdates = [
      'title',
      'description',
      'status',
      'priority',
      'dueDate',
      'assignedTo',
      'tags',
    ];

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    });

    await task.save();

    task = await Task.findById(task._id)
      .populate('creator', 'name email')
      .populate('assignedTo', 'name email')
      .populate('team', 'name');

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete task
 * @route   DELETE /api/tasks/:id
 * @access  Private
 */
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // Only creator can delete
    if (task.creator.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this task',
      });
    }

    await task.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Upload attachment to task
 * @route   POST /api/tasks/:id/attachments
 * @access  Private
 */
const uploadAttachment = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // Check if user has access
    const userTeams = (req.user.teams || []).map((t) => t.toString());
    const hasAccess =
      task.creator.toString() === req.user.id ||
      (task.assignedTo && task.assignedTo.toString() === req.user.id) ||
      (task.team && userTeams.includes(task.team.toString()));

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to add attachments to this task',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file',
      });
    }

    const attachment = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      path: req.file.path,
      mimetype: req.file.mimetype,
      size: req.file.size,
      uploadedBy: req.user.id,
    };

    task.attachments.push(attachment);
    await task.save();

    res.status(200).json({
      success: true,
      message: 'Attachment uploaded successfully',
      data: attachment,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
  uploadAttachment,
};
