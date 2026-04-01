import express from 'express';
import Asset from '../models/Asset.js';
import Notification from '../models/Notification.js';
import { protect, isAdmin } from '../middleware/auth.js';
import { createAuditLog, computeChanges } from '../middleware/auditLogger.js';
import { assetValidation } from '../middleware/validate.js';

const router = express.Router();

// GET /api/assets — get all assets (admin) or own assets (user)
router.get('/', protect, async (req, res) => {
  try {
    const { search, status, department, deviceType, lifecycleStatus, page = 1, limit = 10 } = req.query;

    const filter = {};

    // If user role, only show their assigned assets
    if (req.user.role === 'user') {
      filter.assignedTo = req.user._id;
    }

    if (status) filter.status = status;
    if (department) filter.department = department;
    if (deviceType) filter.deviceType = deviceType;
    if (lifecycleStatus) filter.lifecycleStatus = lifecycleStatus;
    if (search) {
      filter.$or = [
        { serialNumber: { $regex: search, $options: 'i' } },
        { device: { $regex: search, $options: 'i' } },
        { vendor: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await Asset.countDocuments(filter);
    const assets = await Asset.find(filter)
      .populate('assignedTo', 'name userId department')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      assets,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/assets/metrics — asset metrics (admin only)
router.get('/metrics', protect, isAdmin, async (req, res) => {
  try {
    const totalAssets = await Asset.countDocuments();
    const availableAssets = await Asset.countDocuments({ status: 'Available' });
    const maintenanceAssets = await Asset.countDocuments({ status: 'Maintenance' });
    const assignedAssets = await Asset.countDocuments({ status: 'Assigned' });

    // Additional lifecycle metrics
    const retiredAssets = await Asset.countDocuments({ lifecycleStatus: 'Retired' });

    const totalValue = await Asset.aggregate([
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
      availableAssets,
      maintenanceAssets,
      assignedAssets,
      retiredAssets,
      totalAssetValue: totalValue[0]?.total || 0,
      warrantyExpiringSoon,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/assets — create asset (admin only)
router.post('/', protect, isAdmin, assetValidation, async (req, res) => {
  try {
    const {
      serialNumber, device, deviceType, configuration, department, warrantyExpiry,
      purchaseDate, purchaseCost, vendor, invoiceNumber, depreciationRate,
      lifecycleStatus, location, notes, endOfLife,
    } = req.body;

    const existingAsset = await Asset.findOne({ serialNumber });
    if (existingAsset) {
      return res.status(400).json({ message: 'Asset with this serial number already exists' });
    }

    const asset = await Asset.create({
      serialNumber, device, deviceType, configuration, department, warrantyExpiry,
      purchaseDate, purchaseCost, vendor, invoiceNumber, depreciationRate,
      lifecycleStatus, location, notes, endOfLife,
    });

    // Audit log
    await createAuditLog({
      action: 'CREATE',
      entityType: 'Asset',
      entityId: asset._id,
      performedBy: req.user._id,
      description: `Created asset: ${device} (${serialNumber})`,
      req,
    });

    res.status(201).json(asset);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/assets/bulk-import — bulk import assets (admin only)
router.post('/bulk-import', protect, isAdmin, async (req, res) => {
  try {
    const { assets: assetsList } = req.body;

    if (!Array.isArray(assetsList) || assetsList.length === 0) {
      return res.status(400).json({ message: 'Provide an array of assets' });
    }

    const results = { success: 0, failed: 0, errors: [] };

    for (const assetData of assetsList) {
      try {
        const existing = await Asset.findOne({ serialNumber: assetData.serialNumber });
        if (existing) {
          results.failed++;
          results.errors.push(`${assetData.serialNumber}: Already exists`);
          continue;
        }

        await Asset.create(assetData);
        results.success++;
      } catch (err) {
        results.failed++;
        results.errors.push(`${assetData.serialNumber || 'Unknown'}: ${err.message}`);
      }
    }

    // Audit log
    await createAuditLog({
      action: 'CREATE',
      entityType: 'Asset',
      performedBy: req.user._id,
      description: `Bulk imported ${results.success} assets (${results.failed} failed)`,
      req,
    });

    res.json(results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/assets/:id — update asset (admin only)
router.put('/:id', protect, isAdmin, async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);
    if (!asset) {
      return res.status(404).json({ message: 'Asset not found' });
    }

    const oldAsset = asset.toObject();
    const {
      serialNumber, device, deviceType, configuration, status, department, warrantyExpiry,
      purchaseDate, purchaseCost, vendor, invoiceNumber, depreciationRate,
      lifecycleStatus, location, notes, endOfLife,
    } = req.body;

    if (serialNumber) asset.serialNumber = serialNumber;
    if (device) asset.device = device;
    if (deviceType) asset.deviceType = deviceType;
    if (configuration) asset.configuration = configuration;
    if (status) asset.status = status;
    if (department !== undefined) asset.department = department;
    if (warrantyExpiry !== undefined) asset.warrantyExpiry = warrantyExpiry;
    if (purchaseDate !== undefined) asset.purchaseDate = purchaseDate;
    if (purchaseCost !== undefined) asset.purchaseCost = purchaseCost;
    if (vendor !== undefined) asset.vendor = vendor;
    if (invoiceNumber !== undefined) asset.invoiceNumber = invoiceNumber;
    if (depreciationRate !== undefined) asset.depreciationRate = depreciationRate;
    if (lifecycleStatus) asset.lifecycleStatus = lifecycleStatus;
    if (location !== undefined) asset.location = location;
    if (notes !== undefined) asset.notes = notes;
    if (endOfLife !== undefined) asset.endOfLife = endOfLife;

    await asset.save();

    // Compute changes for audit log
    const changes = computeChanges(oldAsset, asset.toObject(), [
      'serialNumber', 'device', 'deviceType', 'status', 'department',
      'lifecycleStatus', 'vendor', 'location',
    ]);

    // Audit log
    await createAuditLog({
      action: 'UPDATE',
      entityType: 'Asset',
      entityId: asset._id,
      performedBy: req.user._id,
      description: `Updated asset: ${asset.device} (${asset.serialNumber})`,
      changes,
      req,
    });

    res.json(asset);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/assets/:id — delete asset (admin only)
router.delete('/:id', protect, isAdmin, async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);
    if (!asset) {
      return res.status(404).json({ message: 'Asset not found' });
    }

    const assetInfo = `${asset.device} (${asset.serialNumber})`;

    await Asset.findByIdAndDelete(req.params.id);

    // Audit log
    await createAuditLog({
      action: 'DELETE',
      entityType: 'Asset',
      entityId: asset._id,
      performedBy: req.user._id,
      description: `Deleted asset: ${assetInfo}`,
      req,
    });

    res.json({ message: 'Asset deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/assets/bulk-delete — bulk delete assets (admin only)
router.post('/bulk-delete', protect, isAdmin, async (req, res) => {
  try {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: 'Provide an array of asset IDs' });
    }

    const result = await Asset.deleteMany({ _id: { $in: ids } });

    // Audit log
    await createAuditLog({
      action: 'DELETE',
      entityType: 'Asset',
      performedBy: req.user._id,
      description: `Bulk deleted ${result.deletedCount} assets`,
      req,
    });

    res.json({ message: `${result.deletedCount} assets deleted` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/assets/bulk-update — bulk update assets (admin only)
router.put('/bulk-update', protect, isAdmin, async (req, res) => {
  try {
    const { ids, updates } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: 'Provide an array of asset IDs' });
    }

    const result = await Asset.updateMany(
      { _id: { $in: ids } },
      { $set: updates }
    );

    // Audit log
    await createAuditLog({
      action: 'UPDATE',
      entityType: 'Asset',
      performedBy: req.user._id,
      description: `Bulk updated ${result.modifiedCount} assets`,
      changes: updates,
      req,
    });

    res.json({ message: `${result.modifiedCount} assets updated` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
