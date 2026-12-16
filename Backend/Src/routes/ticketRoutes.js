const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const {
  createTicket,
  deleteTicket,
  getTicket,
  listTickets,
  updateTicketStatus,
} = require('../controllers/ticketController');

const router = express.Router();

router.use(requireAuth);
router.route('/').get(listTickets).post(createTicket);
router.get('/:id', getTicket);
router.put('/:id/status', updateTicketStatus);
router.delete('/:id', deleteTicket);

module.exports = router;
