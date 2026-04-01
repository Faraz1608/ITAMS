import express from 'express';
import Asset from '../models/Asset.js';
import User from '../models/User.js';
import Allocation from '../models/Allocation.js';
import MaintenanceTicket from '../models/MaintenanceTicket.js';
import AssetRequest from '../models/AssetRequest.js';
import { protect, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// GET /api/dashboard/stats — aggregated dashboard data (admin only)
router.get('/stats', protect, isAdmin, async (req, res) => {
  try {
    // Asset KPIs
    const totalAssets = await Asset.countDocuments();
    const availableAssets = await Asset.countDocuments({ status: 'Available' });
    const maintenanceAssets = await Asset.countDocuments({ status: 'Maintenance' });
    const assignedAssets = await Asset.countDocuments({ status: 'Assigned' });

    // User KPIs
    const totalUsers = await User.countDocuments();

    // Warranty active assets (warranty not expired)
    const warrantyActiveAssets = await Asset.countDocuments({
      warrantyExpiry: { $gte: new Date() },
    });

    // Warranty expiring within 30 days
    const warrantyExpiringSoon = await Asset.countDocuments({
      warrantyExpiry: {
        $gte: new Date(),
        $lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    // Total asset value
    const totalValueResult = await Asset.aggregate([
      { $match: { purchaseCost: { $gt: 0 } } },
      { $group: { _id: null, total: { $sum: '$purchaseCost' } } },
    ]);
    const totalAssetValue = totalValueResult[0]?.total || 0;

    // Open maintenance tickets
    const openTickets = await MaintenanceTicket.countDocuments({ status: { $in: ['Open', 'In Progress'] } });

    // Pending asset requests
    const pendingRequests = await AssetRequest.countDocuments({ status: 'Pending' });

    // Assets by Department
    const assetsByDepartment = await Asset.aggregate([
      { $match: { department: { $ne: '' } } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Asset Status Distribution
    const assetStatusDistribution = await Asset.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    // Lifecycle Status Distribution
    const lifecycleDistribution = await Asset.aggregate([
      { $group: { _id: '$lifecycleStatus', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Recent asset assignments (last 10)
    const recentAssignments = await Allocation.find({ status: 'Assigned' })
      .populate('userId', 'name userId department')
      .populate('assetId', 'serialNumber device configuration status')
      .sort({ allocationDate: -1 })
      .limit(10);

    // Asset allocation trend — monthly data for last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const allocationTrend = await Allocation.aggregate([
      { $match: { allocationDate: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$allocationDate' },
            month: { $month: '$allocationDate' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Current month allocations
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const thisMonthAllocations = await Allocation.countDocuments({
      allocationDate: { $gte: startOfMonth },
    });
    const lastMonthAllocations = await Allocation.countDocuments({
      allocationDate: { $gte: startOfLastMonth, $lte: endOfLastMonth },
    });

    res.json({
      totalAssets,
      availableAssets,
      maintenanceAssets,
      assignedAssets,
      totalUsers,
      warrantyActiveAssets,
      warrantyExpiringSoon,
      totalAssetValue,
      openTickets,
      pendingRequests,
      assetsByDepartment,
      assetStatusDistribution,
      lifecycleDistribution,
      recentAssignments,
      allocationTrend,
      thisMonthAllocations,
      lastMonthAllocations,
      changeFromLastMonth: thisMonthAllocations - lastMonthAllocations,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
