import express from 'express';
import AssetRequest from '../models/AssetRequest.js';
import Notification from '../models/Notification.js';
import { protect, isAdmin } from '../middleware/auth.js';
import { createAuditLog } from '../middleware/auditLogger.js';

const router = express.Router();

// GET /api/asset-requests — get requests
router.get('/', protect, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const filter = {};

    // Regular users see only their own requests
    if (req.user.role !== 'admin') {
      filter.requestedBy = req.user._id;
    }

    if (status) filter.status = status;

    const total = await AssetRequest.countDocuments(filter);
    const requests = await AssetRequest.find(filter)
      .populate('requestedBy', 'name userId department email')
      .populate('reviewedBy', 'name userId')
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    res.json({
      requests,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/asset-requests/metrics — request metrics (admin)
router.get('/metrics', protect, isAdmin, async (req, res) => {
  try {
    const totalRequests = await AssetRequest.countDocuments();
    const pendingRequests = await AssetRequest.countDocuments({ status: 'Pending' });
    const approvedRequests = await AssetRequest.countDocuments({ status: 'Approved' });
    const rejectedRequests = await AssetRequest.countDocuments({ status: 'Rejected' });

    res.json({ totalRequests, pendingRequests, approvedRequests, rejectedRequests });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/asset-requests — submit a request (any user)
router.post('/', protect, async (req, res) => {
  try {
    const { assetType, justification, specifications, priority } = req.body;

    const request = await AssetRequest.create({
      requestedBy: req.user._id,
      assetType,
      justification,
      specifications,
      priority,
    });

    // Notify all admins
    const User = (await import('../models/User.js')).default;
    const admins = await User.find({ role: 'admin' });
    for (const admin of admins) {
      await Notification.create({
        userId: admin._id,
        type: 'REQUEST_SUBMITTED',
        title: 'New Asset Request',
        message: `${req.user.name} requested a ${assetType}: ${justification.substring(0, 60)}...`,
        link: '/asset-requests',
      });
    }

    // Audit log
    await createAuditLog({
      action: 'CREATE',
      entityType: 'AssetRequest',
      entityId: request._id,
      performedBy: req.user._id,
      description: `Submitted asset request ${request.requestId} for ${assetType}`,
      req,
    });

    const populated = await AssetRequest.findById(request._id)
      .populate('requestedBy', 'name userId department email');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/asset-requests/:id/review — approve/reject request (admin)
router.put('/:id/review', protect, isAdmin, async (req, res) => {
  try {
    const request = await AssetRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    const { status, reviewNotes } = req.body;

    if (!['Approved', 'Rejected', 'Fulfilled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Use Approved, Rejected, or Fulfilled.' });
    }

    request.status = status;
    request.reviewedBy = req.user._id;
    request.reviewNotes = reviewNotes || '';
    request.reviewedAt = new Date();
    await request.save();

    // Notify the requester
    await Notification.create({
      userId: request.requestedBy,
      type: status === 'Approved' ? 'REQUEST_APPROVED' : 'REQUEST_REJECTED',
      title: `Request ${request.requestId} ${status}`,
      message: `Your ${request.assetType} request has been ${status.toLowerCase()}.${reviewNotes ? ' Note: ' + reviewNotes : ''}`,
      link: '/my-assets',
    });

    // Audit log
    await createAuditLog({
      action: 'UPDATE',
      entityType: 'AssetRequest',
      entityId: request._id,
      performedBy: req.user._id,
      description: `${status} asset request ${request.requestId}`,
      req,
    });

    const populated = await AssetRequest.findById(request._id)
      .populate('requestedBy', 'name userId department email')
      .populate('reviewedBy', 'name userId');

    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
