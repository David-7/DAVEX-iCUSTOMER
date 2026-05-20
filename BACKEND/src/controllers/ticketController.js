const Ticket = require('../models/Ticket');
const TicketLog = require('../models/TicketLog');
const User = require('../models/User');
const { getIO } = require('../config/socket');
const logger = require('../utils/logger');
const { TICKET_STATUSES } = require('../constants/roles');

// Helper: end of day
const getEndOfDay = () => {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return end;
};

// Helper: start of day
const getStartOfDay = () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return start;
};

// Helper: log ticket action
const logAction = async (ticketId, ticketNo, action, oldStatus, newStatus, performedBy, performedByName, note = '') => {
  await TicketLog.create({
    ticketId, ticketNo, action, oldStatus, newStatus, performedBy, performedByName, note,
  });
};

// Helper: emit queue update
const emitQueueUpdate = async () => {
  try {
    const io = getIO();
    const waitingTickets = await Ticket.find({
      status: { $in: ['WAITING', 'CALLED', 'SERVING'] },
      archived: false,
    }).sort({ priority: -1, createdAt: 1 }).populate('assignedAgent', 'name systemId deskNumber');

    io.emit('queue:updated', waitingTickets);
  } catch (error) {
    logger.error(`Queue emit error: ${error.message}`);
  }
};

// @desc    Create ticket (receptionist)
// @route   POST /api/tickets
exports.createTicket = async (req, res) => {
  try {
    const { customerName, email, phone, serviceType, issueSummary, priority, branch } = req.body;
    const branchCode = branch || 'PRE4';

    const ticketNo = await Ticket.generateTicketNo(branchCode);
    const securePin = Ticket.generateSecurePin();

    // Calculate queue position
    const waitingCount = await Ticket.countDocuments({
      status: TICKET_STATUSES.WAITING,
      archived: false,
      createdAt: { $gte: getStartOfDay() },
    });

    const ticket = await Ticket.create({
      ticketNo,
      customerName: customerName.trim(),
      email: email ? email.toLowerCase().trim() : null,
      phone: phone || null,
      serviceType: serviceType.trim(),
      issueSummary: issueSummary ? issueSummary.trim() : '',
      priority: priority || 'medium',
      branch: branchCode,
      securePin,
      createdBy: req.user._id,
      queuePosition: waitingCount + 1,
      expiresAt: getEndOfDay(),
    });

    await logAction(ticket._id, ticketNo, 'CREATED', null, 'WAITING', req.user._id, req.user.name);

    // Emit real-time update
    await emitQueueUpdate();

    logger.info(`Ticket created: ${ticketNo} | By: ${req.user.systemId}`);

    res.status(201).json({
      success: true,
      data: {
        ticket,
        securePin,
        message: `Ticket ${ticketNo} created. PIN: ${securePin}`,
      },
    });
  } catch (error) {
    logger.error(`Create ticket error: ${error.message}`);
    res.status(500).json({ success: false, message: error.message || 'Server error' });
  }
};

// @desc    Get all tickets
// @route   GET /api/tickets
exports.getTickets = async (req, res) => {
  try {
    const { status, priority, search, page = 1, limit = 50, archived = 'false', date } = req.query;
    const filter = {};

    if (archived === 'true') {
      filter.archived = true;
    } else {
      filter.archived = false;
      if (!date) {
        filter.createdAt = { $gte: getStartOfDay() };
      }
    }

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (date) {
      const d = new Date(date);
      const nextDay = new Date(d);
      nextDay.setDate(nextDay.getDate() + 1);
      filter.createdAt = { $gte: d, $lt: nextDay };
    }
    if (search) {
      filter.$or = [
        { ticketNo: { $regex: search, $options: 'i' } },
        { customerName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Ticket.countDocuments(filter);
    const tickets = await Ticket.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('assignedAgent', 'name systemId deskNumber')
      .populate('createdBy', 'name systemId');

    res.json({
      success: true,
      data: tickets,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get waiting queue
// @route   GET /api/tickets/queue
exports.getQueue = async (req, res) => {
  try {
    const tickets = await Ticket.find({
      status: { $in: ['WAITING', 'CALLED', 'SERVING'] },
      archived: false,
      createdAt: { $gte: getStartOfDay() },
    })
      .sort({ priority: -1, createdAt: 1 })
      .populate('assignedAgent', 'name systemId deskNumber');

    res.json({ success: true, data: tickets });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Pick/lock ticket (support agent)
// @route   PUT /api/tickets/:id/pick
exports.pickTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    if (ticket.status !== TICKET_STATUSES.WAITING) {
      return res.status(400).json({ success: false, message: 'Ticket is not in waiting status' });
    }

    if (ticket.lockedBy && ticket.lockedBy.toString() !== req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Ticket is locked by another agent' });
    }

    ticket.assignedAgent = req.user._id;
    ticket.assignedAgentName = req.user.name;
    ticket.deskNumber = req.user.deskNumber;
    ticket.lockedBy = req.user._id;
    ticket.lockedAt = new Date();
    ticket.status = TICKET_STATUSES.CALLED;
    ticket.calledAt = new Date();
    await ticket.save();

    await logAction(ticket._id, ticket.ticketNo, 'CALLED', 'WAITING', 'CALLED', req.user._id, req.user.name);

    // Emit to moderator display
    const io = getIO();
    io.to('moderator:display').emit('moderator:calling', {
      agentName: req.user.name,
      deskNumber: req.user.deskNumber,
      customerName: ticket.customerName,
      ticketNo: ticket.ticketNo,
      type: 'CALLING',
    });

    await emitQueueUpdate();

    logger.info(`Ticket picked: ${ticket.ticketNo} | Agent: ${req.user.systemId}`);
    res.json({ success: true, data: ticket });
  } catch (error) {
    logger.error(`Pick ticket error: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Start serving
// @route   PUT /api/tickets/:id/serve
exports.serveTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    if (ticket.assignedAgent.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not assigned to you' });
    }

    const oldStatus = ticket.status;
    ticket.status = TICKET_STATUSES.SERVING;
    ticket.servingStartedAt = new Date();
    await ticket.save();

    await logAction(ticket._id, ticket.ticketNo, 'SERVING', oldStatus, 'SERVING', req.user._id, req.user.name);

    // Emit to moderator display
    const io = getIO();
    io.to('moderator:display').emit('moderator:serving', {
      agentName: req.user.name,
      deskNumber: req.user.deskNumber || ticket.deskNumber,
      customerName: ticket.customerName,
      ticketNo: ticket.ticketNo,
      type: 'SERVING',
    });

    await emitQueueUpdate();

    logger.info(`Ticket serving: ${ticket.ticketNo} | Agent: ${req.user.systemId}`);
    res.json({ success: true, data: ticket });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update ticket status
// @route   PUT /api/tickets/:id/status
exports.updateTicketStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    const validStatuses = Object.values(TICKET_STATUSES);

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    const oldStatus = ticket.status;
    ticket.status = status;

    if (status === TICKET_STATUSES.RESOLVED || status === TICKET_STATUSES.CLOSED) {
      ticket.resolvedAt = new Date();
      ticket.lockedBy = null;
    }

    if (note) {
      ticket.notes.push({ text: note, addedBy: req.user._id, addedAt: new Date() });
    }

    await ticket.save();
    await logAction(ticket._id, ticket.ticketNo, status, oldStatus, status, req.user._id, req.user.name, note || '');

    const io = getIO();
    if (status === TICKET_STATUSES.RESOLVED || status === TICKET_STATUSES.CLOSED) {
      io.to('moderator:display').emit('moderator:clear', { ticketNo: ticket.ticketNo });
    }

    await emitQueueUpdate();

    logger.info(`Ticket status: ${ticket.ticketNo} | ${oldStatus} -> ${status} | By: ${req.user.systemId}`);
    res.json({ success: true, data: ticket });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Add note to ticket
// @route   PUT /api/tickets/:id/note
exports.addNote = async (req, res) => {
  try {
    const { note } = req.body;
    if (!note || typeof note !== 'string') {
      return res.status(400).json({ success: false, message: 'Note is required' });
    }

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    ticket.notes.push({ text: note.trim(), addedBy: req.user._id, addedAt: new Date() });
    await ticket.save();

    await logAction(ticket._id, ticket.ticketNo, 'NOTE_ADDED', ticket.status, ticket.status, req.user._id, req.user.name, note);

    res.json({ success: true, data: ticket });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Track ticket (customer portal - no auth)
// @route   POST /api/tickets/track
exports.trackTicket = async (req, res) => {
  try {
    const { ticketNo, identifier } = req.body;
    const normalizedTicket = ticketNo.trim().toUpperCase();

    const query = { ticketNo: normalizedTicket };

    // Check if identifier is email or PIN
    if (identifier.includes('@')) {
      query.email = identifier.toLowerCase().trim();
    } else {
      query.securePin = identifier.trim();
    }

    const ticket = await Ticket.findOne(query)
      .select('ticketNo customerName serviceType status queuePosition deskNumber assignedAgentName priority createdAt expiresAt archived')
      .populate('assignedAgent', 'name deskNumber');

    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found. Please check your ticket number and email/PIN.' });
    }

    // Check if expired
    if (ticket.archived || new Date() > ticket.expiresAt) {
      return res.status(410).json({ success: false, message: 'INVALID OR EXPIRED TICKET. This ticket is no longer valid.' });
    }

    // Calculate live queue position
    let queuePosition = null;
    if (ticket.status === 'WAITING') {
      const ahead = await Ticket.countDocuments({
        status: 'WAITING',
        archived: false,
        createdAt: { $lt: ticket.createdAt, $gte: getStartOfDay() },
      });
      queuePosition = ahead + 1;
    }

    res.json({
      success: true,
      data: {
        ticketNo: ticket.ticketNo,
        customerName: ticket.customerName,
        serviceType: ticket.serviceType,
        status: ticket.status,
        queuePosition,
        deskNumber: ticket.deskNumber,
        assignedAgent: ticket.assignedAgentName || (ticket.assignedAgent ? ticket.assignedAgent.name : null),
        priority: ticket.priority,
        createdAt: ticket.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Reassign ticket
// @route   PUT /api/tickets/:id/reassign
exports.reassignTicket = async (req, res) => {
  try {
    const { agentId } = req.body;
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    const agent = await User.findById(agentId);
    if (!agent || agent.role !== 'support_agent') {
      return res.status(400).json({ success: false, message: 'Invalid agent' });
    }

    const oldAgent = ticket.assignedAgentName;
    ticket.assignedAgent = agent._id;
    ticket.assignedAgentName = agent.name;
    ticket.deskNumber = agent.deskNumber;
    ticket.lockedBy = agent._id;
    await ticket.save();

    await logAction(ticket._id, ticket.ticketNo, 'REASSIGNED', ticket.status, ticket.status, req.user._id, req.user.name, `Reassigned from ${oldAgent} to ${agent.name}`);

    await emitQueueUpdate();
    res.json({ success: true, data: ticket });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get ticket stats
// @route   GET /api/tickets/stats
exports.getTicketStats = async (req, res) => {
  try {
    const todayStart = getStartOfDay();
    const todayFilter = { createdAt: { $gte: todayStart }, archived: false };

    const [waiting, called, serving, resolved, closed, pending, total] = await Promise.all([
      Ticket.countDocuments({ ...todayFilter, status: 'WAITING' }),
      Ticket.countDocuments({ ...todayFilter, status: 'CALLED' }),
      Ticket.countDocuments({ ...todayFilter, status: 'SERVING' }),
      Ticket.countDocuments({ ...todayFilter, status: 'RESOLVED' }),
      Ticket.countDocuments({ ...todayFilter, status: 'CLOSED' }),
      Ticket.countDocuments({ ...todayFilter, status: 'PENDING' }),
      Ticket.countDocuments(todayFilter),
    ]);

    // Average wait time
    const resolvedTickets = await Ticket.find({
      ...todayFilter,
      status: { $in: ['RESOLVED', 'CLOSED'] },
      servingStartedAt: { $ne: null },
    }).select('createdAt servingStartedAt');

    let avgWaitTime = 0;
    if (resolvedTickets.length > 0) {
      const totalWait = resolvedTickets.reduce((sum, t) => {
        return sum + (t.servingStartedAt - t.createdAt);
      }, 0);
      avgWaitTime = Math.round(totalWait / resolvedTickets.length / 60000);
    }

    res.json({
      success: true,
      data: {
        waiting, called, serving, resolved, closed, pending, total, avgWaitTime,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get ticket logs
// @route   GET /api/tickets/:id/logs
exports.getTicketLogs = async (req, res) => {
  try {
    const logs = await TicketLog.find({ ticketId: req.params.id })
      .sort({ createdAt: -1 })
      .populate('performedBy', 'name systemId');
    res.json({ success: true, data: logs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
