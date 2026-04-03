import express from 'express';
import Allocation from '../models/Allocation.js';
import Asset from '../models/Asset.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { protect, isAdmin } from '../middleware/auth.js';
import { createAuditLog } from '../middleware/auditLogger.js';

const router = express.Router();

// GET /api/allocations — get all allocations (admin only)
router.get('/', protect, isAdmin, async (req, res) => {
  try {
    const { search, status, department, page = 1, limit = 10 } = req.query;

    let pipeline = [];

    // Lookup user and asset info
    pipeline.push(
      { $lookup: { from: 'users', localField: 'userId', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      { $lookup: { from: 'assets', localField: 'assetId', foreignField: '_id', as: 'asset' } },
      { $unwind: '$asset' }
    );

    // Apply filters
    const match = {};
    if (status) match.status = status;
    if (department) match['user.department'] = department;
    if (search) {
      match.$or = [
        { 'user.name': { $regex: search, $options: 'i' } },
        { 'user.email': { $regex: search, $options: 'i' } },
        { 'user.userId': { $regex: search, $options: 'i' } },
        { 'asset.serialNumber': { $regex: search, $options: 'i' } },
      ];
    }
    if (Object.keys(match).length > 0) {
      pipeline.push({ $match: match });
    }

    // Count total
    const countPipeline = [...pipeline, { $count: 'total' }];
    const countResult = await Allocation.aggregate(countPipeline);
    const total = countResult[0]?.total || 0;

    // Sort and paginate
    pipeline.push(
      { $sort: { allocationDate: -1 } },
      { $skip: (Number(page) - 1) * Number(limit) },
      { $limit: Number(limit) },
      {
        $project: {
          _id: 1,
          allocationDate: 1,
          expectedReturnDate: 1,
          returnDate: 1,
          returnedDate: 1,
          status: 1,
          'user._id': 1,
          'user.userId': 1,
          'user.name': 1,
          'user.department': 1,
          'asset._id': 1,
          'asset.serialNumber': 1,
          'asset.device': 1,
        },
      }
    );

    const allocations = await Allocation.aggregate(pipeline);

    res.json({
      allocations,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/allocations/metrics — allocation metrics (admin only)
router.get('/metrics', protect, isAdmin, async (req, res) => {
  try {
    const totalAllocations = await Allocation.countDocuments({ status: { $ne: 'Returned' } });
    const pendingReturns = await Allocation.countDocuments({ status: 'Pending' });

    // Overdue = asset not yet returned and expected return deadline has passed
    const overdueReturns = await Allocation.countDocuments({
      status: { $in: ['Assigned', 'Pending'] },
      expectedReturnDate: { $ne: null, $lt: new Date() },
    });

    res.json({ totalAllocations, pendingReturns, overdueReturns });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/allocations — allocate asset to user (admin only)
router.post('/', protect, isAdmin, async (req, res) => {
  try {
    const { userId, assetId, expectedReturnDate } = req.body;

    const user = await User.findById(userId);
    if (!user || user.status === 'Inactive') {
      return res.status(400).json({ message: 'User not found or inactive' });
    }

    const asset = await Asset.findById(assetId);
    if (!asset || asset.status !== 'Available') {
      return res.status(400).json({ message: 'Asset not found or not available' });
    }

    // Create allocation
    const allocation = await Allocation.create({
      userId,
      assetId,
      allocationDate: new Date(),
      expectedReturnDate: expectedReturnDate || null,
      status: 'Assigned',
    });

    // Update asset status
    asset.status = 'Assigned';
    asset.assignedTo = userId;
    asset.department = user.department;
    asset.lifecycleStatus = 'Deployed';
    await asset.save();

    // Notify the user about the new asset
    await Notification.create({
      userId: userId,
      type: 'ASSET_ASSIGNED',
      title: 'New Asset Assigned',
      message: `${asset.device} (${asset.serialNumber}) has been assigned to you`,
      link: '/my-assets',
    });

    // Audit log
    await createAuditLog({
      action: 'ALLOCATE',
      entityType: 'Allocation',
      entityId: allocation._id,
      performedBy: req.user._id,
      description: `Allocated ${asset.device} (${asset.serialNumber}) to ${user.name}`,
      req,
    });

    res.status(201).json(allocation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/allocations/:id/return — mark allocation for return (admin only)
router.put('/:id/return', protect, isAdmin, async (req, res) => {
  try {
    const allocation = await Allocation.findById(req.params.id);
    if (!allocation) {
      return res.status(404).json({ message: 'Allocation not found' });
    }

    allocation.status = 'Pending';
    allocation.returnDate = new Date();
    await allocation.save();

    // Notify the user about the return initiation
    const asset = await Asset.findById(allocation.assetId);
    await Notification.create({
      userId: allocation.userId,
      type: 'RETURN_INITIATED',
      title: 'Asset Return Initiated',
      message: `Return has been initiated for ${asset?.device || 'Asset'} (${asset?.serialNumber || ''}). Please return the asset at the earliest.`,
      link: '/my-assets',
    });

    // Audit log
    await createAuditLog({
      action: 'RETURN',
      entityType: 'Allocation',
      entityId: allocation._id,
      performedBy: req.user._id,
      description: `Initiated return for allocation ${allocation._id}`,
      req,
    });

    res.json(allocation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/allocations/:id/complete-return — complete the return (admin only)
router.put('/:id/complete-return', protect, isAdmin, async (req, res) => {
  try {
    const allocation = await Allocation.findById(req.params.id);
    if (!allocation) {
      return res.status(404).json({ message: 'Allocation not found' });
    }

    allocation.status = 'Returned';
    allocation.returnedDate = new Date();
    await allocation.save();

    // Update asset
    const asset = await Asset.findById(allocation.assetId);
    if (asset) {
      asset.status = 'Available';
      asset.assignedTo = null;
      asset.department = '';
      asset.lifecycleStatus = 'In Stock';
      await asset.save();
    }

    // Notify the user
    await Notification.create({
      userId: allocation.userId,
      type: 'ASSET_RETURNED',
      title: 'Asset Return Completed',
      message: `${asset?.device || 'Asset'} (${asset?.serialNumber || ''}) has been returned successfully`,
      link: '/my-assets',
    });

    // Audit log
    await createAuditLog({
      action: 'RETURN',
      entityType: 'Allocation',
      entityId: allocation._id,
      performedBy: req.user._id,
      description: `Completed return for ${asset?.device} (${asset?.serialNumber})`,
      req,
    });

    res.json(allocation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
