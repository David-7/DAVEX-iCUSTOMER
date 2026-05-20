const Department = require('../models/Department');
const logger = require('../utils/logger');

// @desc    Create department
// @route   POST /api/departments
exports.createDepartment = async (req, res) => {
  try {
    const { name, branchCode, description } = req.body;
    const department = await Department.create({
      name: name.trim(),
      branchCode: branchCode.trim().toUpperCase(),
      description: description ? description.trim() : '',
    });

    logger.info(`Department created: ${name} | By: ${req.user.systemId}`);
    res.status(201).json({ success: true, data: department });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Department name already exists' });
    }
    res.status(500).json({ success: false, message: error.message || 'Server error' });
  }
};

// @desc    Get all departments
// @route   GET /api/departments
exports.getDepartments = async (req, res) => {
  try {
    const departments = await Department.find().sort({ name: 1 });
    res.json({ success: true, data: departments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update department
// @route   PUT /api/departments/:id
exports.updateDepartment = async (req, res) => {
  try {
    const { name, branchCode, description, isActive } = req.body;
    const updateData = {};
    if (name) updateData.name = name.trim();
    if (branchCode) updateData.branchCode = branchCode.trim().toUpperCase();
    if (description !== undefined) updateData.description = description;
    if (isActive !== undefined) updateData.isActive = isActive;

    const department = await Department.findByIdAndUpdate(req.params.id, updateData, {
      new: true, runValidators: true,
    });

    if (!department) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }

    res.json({ success: true, data: department });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Server error' });
  }
};

// @desc    Delete department
// @route   DELETE /api/departments/:id
exports.deleteDepartment = async (req, res) => {
  try {
    const department = await Department.findByIdAndDelete(req.params.id);
    if (!department) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }
    res.json({ success: true, message: 'Department deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
