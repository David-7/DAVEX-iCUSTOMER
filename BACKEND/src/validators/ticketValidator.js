const validator = require('validator');

const validateCreateTicket = (req, res, next) => {
  const { customerName, email, phone, serviceType, issueSummary, priority } = req.body;
  const errors = [];

  if (!customerName || typeof customerName !== 'string' || customerName.trim().length < 2) {
    errors.push('Customer name is required (minimum 2 characters)');
  } else if (customerName.length > 100) {
    errors.push('Customer name cannot exceed 100 characters');
  }

  if (email && !validator.isEmail(email)) {
    errors.push('Invalid email format');
  }

  if (phone && typeof phone === 'string') {
    const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
    if (cleanPhone.length < 7 || cleanPhone.length > 15) {
      errors.push('Phone number must be between 7 and 15 digits');
    }
  }

  if (!serviceType || typeof serviceType !== 'string' || serviceType.trim().length < 2) {
    errors.push('Service type is required');
  }

  if (issueSummary && issueSummary.length > 500) {
    errors.push('Issue summary cannot exceed 500 characters');
  }

  if (priority && !['low', 'medium', 'high', 'urgent'].includes(priority)) {
    errors.push('Invalid priority level');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: errors.join(', ') });
  }

  next();
};

const validateTrackTicket = (req, res, next) => {
  const { ticketNo, identifier } = req.body;
  const errors = [];

  if (!ticketNo || typeof ticketNo !== 'string') {
    errors.push('Ticket number is required');
  } else {
    const ticketPattern = /^[A-Z0-9]+-\d{8}-\d{4}$/;
    if (!ticketPattern.test(ticketNo.trim().toUpperCase())) {
      errors.push('Invalid ticket number format');
    }
  }

  if (!identifier || typeof identifier !== 'string') {
    errors.push('Email or PIN is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: errors.join(', ') });
  }

  next();
};

module.exports = { validateCreateTicket, validateTrackTicket };
