const User = require('../models/User');
const logger = require('../utils/logger');

// @desc    Create user (admin only)
// @route   POST /api/users
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role, department, deskNumber } = req.body;

    // Check email exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    // Generate system ID
    const systemId = await User.generateSystemId(role);

    const user = await User.create({
      systemId,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash: password,
      role,
      department: department || null,
      deskNumber: deskNumber || null,
      createdBy: req.user._id,
    });

    logger.info(`User created: ${systemId} | Role: ${role} | By: ${req.user.systemId}`);

    res.status(201).json({
      success: true,
      data: user,
      message: `User created successfully. System ID: ${systemId}`,
    });
  } catch (error) {
    logger.error(`Create user error: ${error.message}`);
    res.status(500).json({ success: false, message: error.message || 'Server error' });
  }
};

// @desc    Get all users
// @route   GET /api/users
exports.getUsers = async (req, res) => {
  try {
    const { role, status, search, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (role) filter.role = role;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { systemId: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: users,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get single user
// @route   GET /api/users/:id
exports.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
exports.updateUser = async (req, res) => {
  try {
    const { name, email, department, deskNumber, status } = req.body;
    const updateData = {};

    if (name) updateData.name = name.trim();
    if (email) updateData.email = email.toLowerCase().trim();
    if (department !== undefined) updateData.department = department;
    if (deskNumber !== undefined) updateData.deskNumber = deskNumber;
    if (status) updateData.status = status;

    const user = await User.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    logger.info(`User updated: ${user.systemId} | By: ${req.user.systemId}`);
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Server error' });
  }
};

// @desc    Reset user password (admin only)
// @route   PUT /api/users/:id/reset-password
exports.resetPassword = async (req, res) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.passwordHash = newPassword;
    await user.save();

    logger.info(`Password reset: ${user.systemId} | By: ${req.user.systemId}`);
    res.json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Suspend/Activate user
// @route   PUT /api/users/:id/toggle-status
exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'admin' && req.user._id.toString() !== user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Cannot modify other admin accounts' });
    }

    user.status = user.status === 'suspended' ? 'active' : 'suspended';
    await user.save({ validateBeforeSave: false });

    logger.info(`User status toggled: ${user.systemId} -> ${user.status} | By: ${req.user.systemId}`);
    res.json({ success: true, data: user, message: `User ${user.status}` });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get dashboard stats
// @route   GET /api/users/stats
exports.getUserStats = async (req, res) => {
  try {
    const stats = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]);

    const statusStats = await User.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      data: {
        byRole: stats.reduce((acc, s) => { acc[s._id] = s.count; return acc; }, {}),
        byStatus: statusStats.reduce((acc, s) => { acc[s._id] = s.count; return acc; }, {}),
        total: await User.countDocuments(),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
