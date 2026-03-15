import express from 'express';
import Asset from '../models/Asset.js';
import { protect, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// GET /api/assets — get all assets (admin) or own assets (user)
router.get('/', protect, async (req, res) => {
  try {
    const { search, status, department, deviceType, page = 1, limit = 10 } = req.query;

    const filter = {};

    // If user role, only show their assigned assets
    if (req.user.role === 'user') {
      filter.assignedTo = req.user._id;
    }

    if (status) filter.status = status;
    if (department) filter.department = department;
    if (deviceType) filter.deviceType = deviceType;
    if (search) {
      filter.$or = [
        { serialNumber: { $regex: search, $options: 'i' } },
        { device: { $regex: search, $options: 'i' } },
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

    res.json({ totalAssets, availableAssets, maintenanceAssets, assignedAssets });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/assets — create asset (admin only)
router.post('/', protect, isAdmin, async (req, res) => {
  try {
    const { serialNumber, device, deviceType, configuration, department, warrantyExpiry } = req.body;

    const existingAsset = await Asset.findOne({ serialNumber });
    if (existingAsset) {
      return res.status(400).json({ message: 'Asset with this serial number already exists' });
    }

    const asset = await Asset.create({
      serialNumber,
      device,
      deviceType,
      configuration,
      department,
      warrantyExpiry,
    });

    res.status(201).json(asset);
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

    const { serialNumber, device, deviceType, configuration, status, department, warrantyExpiry } = req.body;

    if (serialNumber) asset.serialNumber = serialNumber;
    if (device) asset.device = device;
    if (deviceType) asset.deviceType = deviceType;
    if (configuration) asset.configuration = configuration;
    if (status) asset.status = status;
    if (department) asset.department = department;
    if (warrantyExpiry !== undefined) asset.warrantyExpiry = warrantyExpiry;

    await asset.save();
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

    await Asset.findByIdAndDelete(req.params.id);
    res.json({ message: 'Asset deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
