const mongoose = require('mongoose');
const Ticket = require('../models/Ticket');

const validStatuses = ['Open', 'In Progress', 'Resolved'];

function isValidTicketId(id) {
  return mongoose.isValidObjectId(id);
}

async function listTickets(req, res) {
  const tickets = await Ticket.find({ owner: req.user.id }).sort({ createdAt: -1 });
  return res.json({ tickets });
}

async function getTicket(req, res) {
  if (!isValidTicketId(req.params.id)) {
    return res.status(400).json({ message: 'Ticket ID is invalid.' });
  }

  const ticket = await Ticket.findOne({ _id: req.params.id, owner: req.user.id });
  if (!ticket) {
    return res.status(404).json({ message: 'Ticket not found.' });
  }

  return res.json({ ticket });
}

async function createTicket(req, res) {
  const { customerName, customerEmail, subject, description, priority } = req.body;
  const ticket = await Ticket.create({
    customerName,
    customerEmail,
    subject,
    description,
    priority,
    owner: req.user.id,
  });

  return res.status(201).json({ message: 'Ticket created successfully.', ticket });
}

async function updateTicketStatus(req, res) {
  if (!isValidTicketId(req.params.id)) {
    return res.status(400).json({ message: 'Ticket ID is invalid.' });
  }
  if (!validStatuses.includes(req.body.status)) {
    return res.status(400).json({ message: 'Status must be Open, In Progress, or Resolved.' });
  }

  const ticket = await Ticket.findOneAndUpdate(
    { _id: req.params.id, owner: req.user.id },
    { $set: { status: req.body.status } },
    { returnDocument: 'after', runValidators: true },
  );
  if (!ticket) {
    return res.status(404).json({ message: 'Ticket not found.' });
  }

  return res.json({ message: 'Ticket status updated successfully.', ticket });
}

async function deleteTicket(req, res) {
  if (!isValidTicketId(req.params.id)) {
    return res.status(400).json({ message: 'Ticket ID is invalid.' });
  }

  const ticket = await Ticket.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
  if (!ticket) {
    return res.status(404).json({ message: 'Ticket not found.' });
  }

  return res.json({ message: 'Ticket deleted successfully.' });
}

module.exports = {
  createTicket,
  deleteTicket,
  getTicket,
  listTickets,
  updateTicketStatus,
};
