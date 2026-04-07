import express from 'express';
import QRCode from 'qrcode';
import Asset from '../models/Asset.js';

const router = express.Router();

/**
 * GET /api/asset-label/:assetId
 * PUBLIC endpoint (no auth) — returns asset data + QR code for printable label.
 * This is what gets loaded when someone scans the QR code on a physical asset tag.
 */
router.get('/:assetId', async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.assetId)
      .populate('assignedTo', 'name userId department');

    if (!asset) {
      return res.status(404).json({ message: 'Asset not found' });
    }

    // Generate a QR code that points back to this same label page
    const labelUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/asset-label/${asset._id}`;
    const qrImage = await QRCode.toDataURL(labelUrl, {
      width: 200,
      margin: 1,
      color: { dark: '#000000', light: '#ffffff' },
    });

    res.json({
      qrCode: qrImage,
      asset: {
        _id: asset._id,
        serialNumber: asset.serialNumber,
        device: asset.device,
        deviceType: asset.deviceType,
        status: asset.status,
        department: asset.department,
        location: asset.location,
        vendor: asset.vendor,
        assignedTo: asset.assignedTo
          ? { name: asset.assignedTo.name, userId: asset.assignedTo.userId }
          : null,
        purchaseDate: asset.purchaseDate,
        warrantyExpiry: asset.warrantyExpiry,
        configuration: asset.configuration,
        purchaseCost: asset.purchaseCost,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
