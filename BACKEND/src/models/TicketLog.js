const mongoose = require('mongoose');

const ticketLogSchema = new mongoose.Schema({
  ticketId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ticket',
    required: true,
    index: true,
  },
  ticketNo: {
    type: String,
    required: true,
  },
  action: {
    type: String,
    required: true,
    enum: ['CREATED', 'CALLED', 'SERVING', 'PENDING', 'REFERRED', 'RESOLVED', 'CLOSED', 'REASSIGNED', 'NOTE_ADDED', 'LOCKED', 'UNLOCKED', 'ARCHIVED'],
  },
  oldStatus: {
    type: String,
    default: null,
  },
  newStatus: {
    type: String,
    default: null,
  },
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  performedByName: {
    type: String,
    default: null,
  },
  note: {
    type: String,
    default: '',
  },
}, {
  timestamps: true,
});

ticketLogSchema.index({ ticketId: 1, createdAt: -1 });
ticketLogSchema.index({ performedBy: 1, createdAt: -1 });

module.exports = mongoose.model('TicketLog', ticketLogSchema);
