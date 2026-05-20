const mongoose = require('mongoose');
const { TICKET_STATUSES, PRIORITIES } = require('../constants/roles');

const ticketSchema = new mongoose.Schema({
  ticketNo: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  customerName: {
    type: String,
    required: [true, 'Customer name is required'],
    trim: true,
    maxlength: [100, 'Customer name cannot exceed 100 characters'],
  },
  email: {
    type: String,
    lowercase: true,
    trim: true,
    default: null,
  },
  phone: {
    type: String,
    trim: true,
    default: null,
  },
  serviceType: {
    type: String,
    required: [true, 'Service type is required'],
    trim: true,
  },
  issueSummary: {
    type: String,
    trim: true,
    maxlength: [500, 'Issue summary cannot exceed 500 characters'],
    default: '',
  },
  priority: {
    type: String,
    enum: Object.values(PRIORITIES),
    default: PRIORITIES.MEDIUM,
  },
  status: {
    type: String,
    enum: Object.values(TICKET_STATUSES),
    default: TICKET_STATUSES.WAITING,
    index: true,
  },
  assignedAgent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  assignedAgentName: {
    type: String,
    default: null,
  },
  deskNumber: {
    type: Number,
    default: null,
  },
  branch: {
    type: String,
    required: true,
    default: 'PRE4',
  },
  department: {
    type: String,
    default: null,
  },
  securePin: {
    type: String,
    required: true,
  },
  notes: [{
    text: String,
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    addedAt: { type: Date, default: Date.now },
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  queuePosition: {
    type: Number,
    default: 0,
  },
  lockedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  lockedAt: {
    type: Date,
    default: null,
  },
  calledAt: {
    type: Date,
    default: null,
  },
  servingStartedAt: {
    type: Date,
    default: null,
  },
  resolvedAt: {
    type: Date,
    default: null,
  },
  archived: {
    type: Boolean,
    default: false,
    index: true,
  },
  expiresAt: {
    type: Date,
    required: true,
  },
}, {
  timestamps: true,
});

// Indexes for performance
ticketSchema.index({ status: 1, createdAt: 1 });
ticketSchema.index({ branch: 1, createdAt: -1 });
ticketSchema.index({ archived: 1, createdAt: -1 });
ticketSchema.index({ email: 1, securePin: 1 });
ticketSchema.index({ expiresAt: 1 });

// Generate ticket number
ticketSchema.statics.generateTicketNo = async function (branch = 'PRE4') {
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
  const prefix = `${branch}-${dateStr}-`;

  const lastTicket = await this.findOne({
    ticketNo: { $regex: `^${prefix}` },
  }).sort({ ticketNo: -1 });

  let sequence = 1;
  if (lastTicket) {
    const lastSeq = parseInt(lastTicket.ticketNo.split('-').pop(), 10);
    sequence = lastSeq + 1;
  }

  return `${prefix}${String(sequence).padStart(4, '0')}`;
};

// Generate secure PIN for customer tracking
ticketSchema.statics.generateSecurePin = function () {
  const chars = '0123456789';
  let pin = '';
  for (let i = 0; i < 6; i++) {
    pin += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pin;
};

module.exports = mongoose.model('Ticket', ticketSchema);
