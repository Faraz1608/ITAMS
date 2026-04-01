import express from 'express';
import QRCode from 'qrcode';
import Asset from '../models/Asset.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// GET /api/qr/:assetId — generate QR code for an asset
router.get('/:assetId', protect, async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.assetId).populate('assignedTo', 'name userId');
    if (!asset) {
      return res.status(404).json({ message: 'Asset not found' });
    }

    const qrData = JSON.stringify({
      id: asset._id,
      sn: asset.serialNumber,
      device: asset.device,
      type: asset.deviceType,
      status: asset.status,
    });

    const qrImage = await QRCode.toDataURL(qrData, {
      width: 300,
      margin: 2,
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
        assignedTo: asset.assignedTo,
        purchaseDate: asset.purchaseDate,
        warrantyExpiry: asset.warrantyExpiry,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/qr/:assetId/image — return QR as PNG image
router.get('/:assetId/image', protect, async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.assetId);
    if (!asset) {
      return res.status(404).json({ message: 'Asset not found' });
    }

    const qrData = `ITAMS|${asset.serialNumber}|${asset.device}|${asset._id}`;

    const buffer = await QRCode.toBuffer(qrData, {
      width: 300,
      margin: 2,
      type: 'png',
    });

    res.set('Content-Type', 'image/png');
    res.set('Content-Disposition', `inline; filename="qr_${asset.serialNumber}.png"`);
    res.send(buffer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
