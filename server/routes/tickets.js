import express from 'express';
import MaintenanceTicket from '../models/MaintenanceTicket.js';
import Asset from '../models/Asset.js';
import Notification from '../models/Notification.js';
import { protect, isAdmin } from '../middleware/auth.js';
import { createAuditLog } from '../middleware/auditLogger.js';

const router = express.Router();

// GET /api/tickets — get tickets
router.get('/', protect, async (req, res) => {
  try {
    const { search, status, priority, issueType, page = 1, limit = 10 } = req.query;

    const filter = {};

    // Regular users see only their own tickets
    if (req.user.role !== 'admin') {
      filter.reportedBy = req.user._id;
    }

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (issueType) filter.issueType = issueType;

    if (search) {
      filter.$or = [
        { ticketId: { $regex: search, $options: 'i' } },
        { subject: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await MaintenanceTicket.countDocuments(filter);
    const tickets = await MaintenanceTicket.find(filter)
      .populate('assetId', 'serialNumber device deviceType')
      .populate('reportedBy', 'name userId department')
      .populate('assignedTo', 'name userId')
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    res.json({
      tickets,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/tickets/metrics — ticket metrics (admin)
router.get('/metrics', protect, isAdmin, async (req, res) => {
  try {
    const totalTickets = await MaintenanceTicket.countDocuments();
    const openTickets = await MaintenanceTicket.countDocuments({ status: 'Open' });
    const inProgressTickets = await MaintenanceTicket.countDocuments({ status: 'In Progress' });
    const resolvedTickets = await MaintenanceTicket.countDocuments({ status: { $in: ['Resolved', 'Closed'] } });
    const criticalTickets = await MaintenanceTicket.countDocuments({ priority: 'Critical', status: { $nin: ['Resolved', 'Closed'] } });

    res.json({ totalTickets, openTickets, inProgressTickets, resolvedTickets, criticalTickets });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/tickets — create ticket (any authenticated user)
router.post('/', protect, async (req, res) => {
  try {
    const { assetId, issueType, priority, subject, description } = req.body;

    // Verify asset exists
    const asset = await Asset.findById(assetId);
    if (!asset) {
      return res.status(404).json({ message: 'Asset not found' });
    }

    const ticket = await MaintenanceTicket.create({
      assetId,
      reportedBy: req.user._id,
      issueType,
      priority,
      subject,
      description,
    });

    // Create notification for admins
    const User = (await import('../models/User.js')).default;
    const admins = await User.find({ role: 'admin' });
    for (const admin of admins) {
      await Notification.create({
        userId: admin._id,
        type: 'TICKET_CREATED',
        title: 'New Maintenance Ticket',
        message: `${req.user.name} reported an issue: ${subject} (${asset.device})`,
        link: '/tickets',
      });
    }

    // Audit log
    await createAuditLog({
      action: 'CREATE',
      entityType: 'Ticket',
      entityId: ticket._id,
      performedBy: req.user._id,
      description: `Created ticket ${ticket.ticketId}: ${subject}`,
      req,
    });

    const populated = await MaintenanceTicket.findById(ticket._id)
      .populate('assetId', 'serialNumber device deviceType')
      .populate('reportedBy', 'name userId department');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/tickets/:id — update ticket (admin only)
router.put('/:id', protect, isAdmin, async (req, res) => {
  try {
    const ticket = await MaintenanceTicket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    const { status, assignedTo, resolution, cost, priority } = req.body;
    const oldStatus = ticket.status;

    if (status) ticket.status = status;
    if (assignedTo !== undefined) ticket.assignedTo = assignedTo;
    if (resolution) ticket.resolution = resolution;
    if (cost !== undefined) ticket.cost = cost;
    if (priority) ticket.priority = priority;

    if (status === 'Resolved' || status === 'Closed') {
      ticket.resolvedAt = new Date();
    }

    await ticket.save();

    // Notify the reporter about status change
    if (status && status !== oldStatus) {
      await Notification.create({
        userId: ticket.reportedBy,
        type: status === 'Resolved' ? 'TICKET_RESOLVED' : 'TICKET_UPDATED',
        title: `Ticket ${ticket.ticketId} ${status}`,
        message: `Your ticket "${ticket.subject}" has been updated to: ${status}`,
        link: '/my-assets',
      });
    }

    // Audit log
    await createAuditLog({
      action: 'UPDATE',
      entityType: 'Ticket',
      entityId: ticket._id,
      performedBy: req.user._id,
      description: `Updated ticket ${ticket.ticketId}: status → ${ticket.status}`,
      req,
    });

    const populated = await MaintenanceTicket.findById(ticket._id)
      .populate('assetId', 'serialNumber device deviceType')
      .populate('reportedBy', 'name userId department')
      .populate('assignedTo', 'name userId');

    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
