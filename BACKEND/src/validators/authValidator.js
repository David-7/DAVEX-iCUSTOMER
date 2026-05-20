const validator = require('validator');
const { PREFIX_TO_ROLE } = require('../constants/roles');

const validateLogin = (req, res, next) => {
  const { systemId, password } = req.body;
  const errors = [];

  if (!systemId || typeof systemId !== 'string') {
    errors.push('System ID is required');
  } else {
    const trimmed = systemId.trim().toUpperCase();
    const parts = trimmed.split('-');
    if (parts.length !== 2 || !PREFIX_TO_ROLE[parts[0]] || parts[1].length !== 6) {
      errors.push('Invalid System ID format');
    }
  }

  if (!password || typeof password !== 'string') {
    errors.push('Password is required');
  } else if (password.length < 6 || password.length > 128) {
    errors.push('Password must be between 6 and 128 characters');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: errors.join(', ') });
  }

  next();
};

const validateCreateUser = (req, res, next) => {
  const { name, email, password, role, department, deskNumber } = req.body;
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push('Name is required (minimum 2 characters)');
  }

  if (!email || !validator.isEmail(email)) {
    errors.push('Valid email is required');
  }

  if (!password || typeof password !== 'string' || password.length < 8) {
    errors.push('Password must be at least 8 characters');
  }

  if (!role || !['receptionist', 'support_agent', 'moderator', 'supervisor', 'admin'].includes(role)) {
    errors.push('Valid role is required');
  }

  if (deskNumber !== undefined && deskNumber !== null) {
    if (typeof deskNumber !== 'number' || deskNumber < 1) {
      errors.push('Desk number must be a positive number');
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: errors.join(', ') });
  }

  next();
};

module.exports = { validateLogin, validateCreateUser };
