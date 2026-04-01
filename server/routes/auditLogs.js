import express from 'express';
import AuditLog from '../models/AuditLog.js';
import { protect, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// GET /api/audit-logs — get audit logs (admin only)
router.get('/', protect, isAdmin, async (req, res) => {
  try {
    const {
      search,
      action,
      entityType,
      page = 1,
      limit = 20,
      startDate,
      endDate,
    } = req.query;

    const filter = {};

    if (action) filter.action = action;
    if (entityType) filter.entityType = entityType;

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    if (search) {
      filter.$or = [
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await AuditLog.countDocuments(filter);
    const logs = await AuditLog.find(filter)
      .populate('performedBy', 'name userId email')
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    res.json({
      logs,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/audit-logs/stats — audit summary stats
router.get('/stats', protect, isAdmin, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const totalLogs = await AuditLog.countDocuments();
    const todayLogs = await AuditLog.countDocuments({ createdAt: { $gte: today } });

    const actionBreakdown = await AuditLog.aggregate([
      { $group: { _id: '$action', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.json({ totalLogs, todayLogs, actionBreakdown });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
