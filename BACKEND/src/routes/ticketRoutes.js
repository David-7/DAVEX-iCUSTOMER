const express = require('express');
const router = express.Router();
const {
  createTicket, getTickets, getQueue, pickTicket,
  serveTicket, updateTicketStatus, addNote, trackTicket,
  reassignTicket, getTicketStats, getTicketLogs,
} = require('../controllers/ticketController');
const { protect, authorize } = require('../middleware/auth');
const { validateCreateTicket, validateTrackTicket } = require('../validators/ticketValidator');

// Public route - customer tracking
router.post('/track', validateTrackTicket, trackTicket);

// Protected routes
router.use(protect);

router.get('/stats', authorize('admin', 'receptionist', 'supervisor', 'support_agent'), getTicketStats);
router.get('/queue', authorize('admin', 'support_agent', 'moderator', 'supervisor', 'receptionist'), getQueue);

router.route('/')
  .get(authorize('admin', 'receptionist', 'supervisor', 'support_agent'), getTickets)
  .post(authorize('receptionist', 'admin'), validateCreateTicket, createTicket);

router.put('/:id/pick', authorize('support_agent'), pickTicket);
router.put('/:id/serve', authorize('support_agent'), serveTicket);
router.put('/:id/status', authorize('support_agent', 'admin', 'supervisor'), updateTicketStatus);
router.put('/:id/note', authorize('support_agent', 'admin', 'supervisor', 'receptionist'), addNote);
router.put('/:id/reassign', authorize('admin', 'supervisor'), reassignTicket);
router.get('/:id/logs', authorize('admin', 'supervisor'), getTicketLogs);

module.exports = router;
