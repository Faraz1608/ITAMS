import express from 'express';
import { Parser } from 'json2csv';
import Asset from '../models/Asset.js';
import User from '../models/User.js';
import Allocation from '../models/Allocation.js';
import MaintenanceTicket from '../models/MaintenanceTicket.js';
import AuditLog from '../models/AuditLog.js';
import { protect, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// GET /api/reports/assets — export assets
router.get('/assets', protect, isAdmin, async (req, res) => {
  try {
    const { format = 'csv', status, department, deviceType } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (department) filter.department = department;
    if (deviceType) filter.deviceType = deviceType;

    const assets = await Asset.find(filter)
      .populate('assignedTo', 'name userId department')
      .sort({ createdAt: -1 })
      .lean();

    const data = assets.map((a) => ({
      'Serial Number': a.serialNumber,
      'Device': a.device,
      'Device Type': a.deviceType,
      'Status': a.status,
      'Lifecycle Status': a.lifecycleStatus || 'N/A',
      'Department': a.department || 'N/A',
      'Assigned To': a.assignedTo?.name || 'Unassigned',
      'Vendor': a.vendor || 'N/A',
      'Purchase Date': a.purchaseDate ? new Date(a.purchaseDate).toLocaleDateString() : 'N/A',
      'Purchase Cost': a.purchaseCost || 0,
      'Current Value': a.currentValue || 0,
      'Warranty Expiry': a.warrantyExpiry ? new Date(a.warrantyExpiry).toLocaleDateString() : 'N/A',
      'Location': a.location || 'N/A',
      'Configuration': a.configuration ? JSON.stringify(a.configuration) : 'N/A',
    }));

    if (format === 'json') {
      return res.json(data);
    }

    // CSV
    const parser = new Parser();
    const csv = parser.parse(data);
    res.set('Content-Type', 'text/csv');
    res.set('Content-Disposition', `attachment; filename="assets_report_${Date.now()}.csv"`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/reports/allocations — export allocation history
router.get('/allocations', protect, isAdmin, async (req, res) => {
  try {
    const { format = 'csv', startDate, endDate } = req.query;

    const filter = {};
    if (startDate || endDate) {
      filter.allocationDate = {};
      if (startDate) filter.allocationDate.$gte = new Date(startDate);
      if (endDate) filter.allocationDate.$lte = new Date(endDate);
    }

    const allocations = await Allocation.find(filter)
      .populate('userId', 'name userId department')
      .populate('assetId', 'serialNumber device deviceType')
      .sort({ allocationDate: -1 })
      .lean();

    const data = allocations.map((a) => ({
      'User': a.userId?.name || 'N/A',
      'User ID': a.userId?.userId || 'N/A',
      'Department': a.userId?.department || 'N/A',
      'Asset': a.assetId?.device || 'N/A',
      'Serial Number': a.assetId?.serialNumber || 'N/A',
      'Allocation Date': new Date(a.allocationDate).toLocaleDateString(),
      'Expected Return Date': a.expectedReturnDate ? new Date(a.expectedReturnDate).toLocaleDateString() : 'N/A',
      'Return Date': a.returnDate ? new Date(a.returnDate).toLocaleDateString() : 'N/A',
      'Returned Date': a.returnedDate ? new Date(a.returnedDate).toLocaleDateString() : 'N/A',
      'Status': a.status,
    }));

    if (format === 'json') {
      return res.json(data);
    }

    const parser = new Parser();
    const csv = parser.parse(data);
    res.set('Content-Type', 'text/csv');
    res.set('Content-Disposition', `attachment; filename="allocations_report_${Date.now()}.csv"`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/reports/depreciation — asset depreciation report
router.get('/depreciation', protect, isAdmin, async (req, res) => {
  try {
    const { format = 'csv' } = req.query;

    const assets = await Asset.find({ purchaseCost: { $gt: 0 } })
      .sort({ purchaseCost: -1 })
      .lean();

    const data = assets.map((a) => {
      let currentValue = a.purchaseCost;
      if (a.purchaseDate) {
        const years = (Date.now() - new Date(a.purchaseDate).getTime()) / (365.25 * 24 * 60 * 60 * 1000);
        const rate = (a.depreciationRate || 20) / 100;
        currentValue = Math.max(0, Math.round(a.purchaseCost * Math.pow(1 - rate, years)));
      }
      const depreciation = a.purchaseCost - currentValue;

      return {
        'Serial Number': a.serialNumber,
        'Device': a.device,
        'Purchase Date': a.purchaseDate ? new Date(a.purchaseDate).toLocaleDateString() : 'N/A',
        'Purchase Cost (₹)': a.purchaseCost,
        'Depreciation Rate (%)': a.depreciationRate || 20,
        'Current Value (₹)': currentValue,
        'Total Depreciation (₹)': depreciation,
        'Depreciation %': ((depreciation / a.purchaseCost) * 100).toFixed(1) + '%',
      };
    });

    if (format === 'json') {
      return res.json(data);
    }

    const parser = new Parser();
    const csv = parser.parse(data);
    res.set('Content-Type', 'text/csv');
    res.set('Content-Disposition', `attachment; filename="depreciation_report_${Date.now()}.csv"`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/reports/warranty — warranty status report
router.get('/warranty', protect, isAdmin, async (req, res) => {
  try {
    const { format = 'csv' } = req.query;

    const assets = await Asset.find({ warrantyExpiry: { $ne: null } })
      .sort({ warrantyExpiry: 1 })
      .lean();

    const now = new Date();
    const data = assets.map((a) => {
      const expiry = new Date(a.warrantyExpiry);
      const daysLeft = Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));
      let warrantyStatus = 'Active';
      if (daysLeft < 0) warrantyStatus = 'Expired';
      else if (daysLeft <= 30) warrantyStatus = 'Expiring Soon';

      return {
        'Serial Number': a.serialNumber,
        'Device': a.device,
        'Vendor': a.vendor || 'N/A',
        'Warranty Expiry': expiry.toLocaleDateString(),
        'Days Remaining': daysLeft,
        'Warranty Status': warrantyStatus,
      };
    });

    if (format === 'json') {
      return res.json(data);
    }

    const parser = new Parser();
    const csv = parser.parse(data);
    res.set('Content-Type', 'text/csv');
    res.set('Content-Disposition', `attachment; filename="warranty_report_${Date.now()}.csv"`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/reports/summary — overview summary data
router.get('/summary', protect, isAdmin, async (req, res) => {
  try {
    const totalAssets = await Asset.countDocuments();
    const totalUsers = await User.countDocuments();
    const activeAllocations = await Allocation.countDocuments({ status: 'Assigned' });
    const openTickets = await MaintenanceTicket.countDocuments({ status: { $in: ['Open', 'In Progress'] } });

    const totalAssetValue = await Asset.aggregate([
      { $match: { purchaseCost: { $gt: 0 } } },
      { $group: { _id: null, total: { $sum: '$purchaseCost' } } },
    ]);

    const warrantyExpiringSoon = await Asset.countDocuments({
      warrantyExpiry: {
        $gte: new Date(),
        $lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    res.json({
      totalAssets,
      totalUsers,
      activeAllocations,
      openTickets,
      totalAssetValue: totalAssetValue[0]?.total || 0,
      warrantyExpiringSoon,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
