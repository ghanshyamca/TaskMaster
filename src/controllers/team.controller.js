const Team = require('../models/Team');
const User = require('../models/User');
const Task = require('../models/Task');

/**
 * @desc    Create a new team
 * @route   POST /api/teams
 * @access  Private
 */
const createTeam = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    const team = await Team.create({
      name,
      description,
      creator: req.user.id,
    });

    // Add team to user's teams
    await User.findByIdAndUpdate(req.user.id, {
      $push: { teams: team._id },
    });

    await team.populate('creator', 'name email');
    await team.populate('members.user', 'name email');

    res.status(201).json({
      success: true,
      message: 'Team created successfully',
      data: team,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all teams for current user
 * @route   GET /api/teams
 * @access  Private
 */
const getTeams = async (req, res, next) => {
  try {
    const teams = await Team.find({
      'members.user': req.user.id,
    })
      .populate('creator', 'name email')
      .populate('members.user', 'name email')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: teams.length,
      data: teams,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single team
 * @route   GET /api/teams/:id
 * @access  Private
 */
const getTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('creator', 'name email')
      .populate('members.user', 'name email bio')
      .populate('invitations.invitedBy', 'name email');

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found',
      });
    }

    // Check if user is a member
    const isMember = team.members.some(
      (member) => member.user._id.toString() === req.user.id
    );

    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this team',
      });
    }

    // Get team tasks
    const tasks = await Task.find({ team: team._id })
      .populate('creator', 'name email')
      .populate('assignedTo', 'name email')
      .sort('-createdAt')
      .limit(10);

    res.status(200).json({
      success: true,
      data: {
        team,
        recentTasks: tasks,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update team
 * @route   PUT /api/teams/:id
 * @access  Private
 */
const updateTeam = async (req, res, next) => {
  try {
    let team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found',
      });
    }

    // Check if user is owner or admin
    const member = team.members.find(
      (m) => m.user.toString() === req.user.id
    );

    if (!member || !['owner', 'admin'].includes(member.role)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this team',
      });
    }

    const { name, description } = req.body;

    if (name) team.name = name;
    if (description !== undefined) team.description = description;

    await team.save();

    team = await Team.findById(team._id)
      .populate('creator', 'name email')
      .populate('members.user', 'name email');

    res.status(200).json({
      success: true,
      message: 'Team updated successfully',
      data: team,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete team
 * @route   DELETE /api/teams/:id
 * @access  Private
 */
const deleteTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found',
      });
    }

    // Only owner can delete
    const member = team.members.find(
      (m) => m.user.toString() === req.user.id
    );

    if (!member || member.role !== 'owner') {
      return res.status(403).json({
        success: false,
        message: 'Only team owner can delete the team',
      });
    }

    // Remove team from all users
    await User.updateMany(
      { teams: team._id },
      { $pull: { teams: team._id } }
    );

    await team.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Team deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Invite user to team
 * @route   POST /api/teams/:id/invite
 * @access  Private
 */
const inviteToTeam = async (req, res, next) => {
  try {
    const { email } = req.body;

    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found',
      });
    }

    // Check if user is a member
    const isMember = team.members.some(
      (m) => m.user.toString() === req.user.id
    );

    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to invite users to this team',
      });
    }

    // Check if invitation already exists
    const existingInvitation = team.invitations.find(
      (inv) => inv.email === email && inv.status === 'pending'
    );

    if (existingInvitation) {
      return res.status(400).json({
        success: false,
        message: 'Invitation already sent to this email',
      });
    }

    // Check if user is already a member
    const invitedUser = await User.findOne({ email });
    if (invitedUser) {
      const alreadyMember = team.members.some(
        (m) => m.user.toString() === invitedUser._id.toString()
      );

      if (alreadyMember) {
        return res.status(400).json({
          success: false,
          message: 'User is already a team member',
        });
      }
    }

    team.invitations.push({
      email,
      invitedBy: req.user.id,
      status: 'pending',
    });

    await team.save();

    res.status(200).json({
      success: true,
      message: 'Invitation sent successfully',
      data: team.invitations[team.invitations.length - 1],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Accept team invitation
 * @route   POST /api/teams/:id/accept-invitation
 * @access  Private
 */
const acceptInvitation = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found',
      });
    }

    // Find invitation for current user's email
    const invitation = team.invitations.find(
      (inv) => inv.email === req.user.email && inv.status === 'pending'
    );

    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: 'No pending invitation found',
      });
    }

    // Update invitation status
    invitation.status = 'accepted';

    // Add user to team members
    team.members.push({
      user: req.user.id,
      role: 'member',
    });

    await team.save();

    // Add team to user's teams
    await User.findByIdAndUpdate(req.user.id, {
      $push: { teams: team._id },
    });

    await team.populate('members.user', 'name email');

    res.status(200).json({
      success: true,
      message: 'Successfully joined the team',
      data: team,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remove member from team
 * @route   DELETE /api/teams/:id/members/:userId
 * @access  Private
 */
const removeMember = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found',
      });
    }

    // Check if requester is owner or admin
    const requester = team.members.find(
      (m) => m.user.toString() === req.user.id
    );

    if (!requester || !['owner', 'admin'].includes(requester.role)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to remove members',
      });
    }

    // Can't remove the owner
    const memberToRemove = team.members.find(
      (m) => m.user.toString() === req.params.userId
    );

    if (!memberToRemove) {
      return res.status(404).json({
        success: false,
        message: 'Member not found in team',
      });
    }

    if (memberToRemove.role === 'owner') {
      return res.status(400).json({
        success: false,
        message: 'Cannot remove team owner',
      });
    }

    // Remove member
    team.members = team.members.filter(
      (m) => m.user.toString() !== req.params.userId
    );

    await team.save();

    // Remove team from user's teams
    await User.findByIdAndUpdate(req.params.userId, {
      $pull: { teams: team._id },
    });

    res.status(200).json({
      success: true,
      message: 'Member removed successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Leave team
 * @route   POST /api/teams/:id/leave
 * @access  Private
 */
const leaveTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found',
      });
    }

    const member = team.members.find(
      (m) => m.user.toString() === req.user.id
    );

    if (!member) {
      return res.status(400).json({
        success: false,
        message: 'You are not a member of this team',
      });
    }

    if (member.role === 'owner') {
      return res.status(400).json({
        success: false,
        message: 'Team owner cannot leave. Please transfer ownership or delete the team.',
      });
    }

    // Remove member
    team.members = team.members.filter(
      (m) => m.user.toString() !== req.user.id
    );

    await team.save();

    // Remove team from user's teams
    await User.findByIdAndUpdate(req.user.id, {
      $pull: { teams: team._id },
    });

    res.status(200).json({
      success: true,
      message: 'You have left the team',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTeam,
  getTeams,
  getTeam,
  updateTeam,
  deleteTeam,
  inviteToTeam,
  acceptInvitation,
  removeMember,
  leaveTeam,
};
