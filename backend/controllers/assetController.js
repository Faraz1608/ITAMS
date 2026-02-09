import Asset from '../models/Asset.js';

// @desc    Create a new asset
// @route   POST /api/assets
// @access  Public (for now)
export const createAsset = async (req, res) => {
    try {
        const { assetID, category, model, purchaseDate, warrantyStatus, status, currentHolder } = req.body;

        const asset = new Asset({
            assetID,
            category,
            model,
            purchaseDate,
            warrantyStatus,
            status: status || 'STOCK',
            currentHolder: currentHolder || null
        });

        const createdAsset = await asset.save();
        res.status(201).json(createdAsset);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get all assets
// @route   GET /api/assets
// @access  Public
export const getAssets = async (req, res) => {
    try {
        const assets = await Asset.find();
        res.status(200).json(assets);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Assign asset to a user (Stock -> User)
// @route   PUT /api/assets/:id/assign
// @access  Public
export const assignAsset = async (req, res) => {
    try {
        const { userId } = req.body;
        const asset = await Asset.findById(req.params.id);

        if (!asset) {
            return res.status(404).json({ message: 'Asset not found' });
        }

        if (asset.status !== 'STOCK') {
            return res.status(400).json({ message: 'Asset is not in STOCK' });
        }

        asset.status = 'ASSIGNED';
        asset.currentHolder = userId;

        // Optional: Add to history for assignment
        asset.historyLog.push({
            action: 'Assignment',
            newHolder: userId,
            date: Date.now()
        });

        const updatedAsset = await asset.save();
        res.status(200).json(updatedAsset);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Transfer asset from one user to another (User -> User)
// @route   PUT /api/assets/:id/transfer
// @access  Public
export const transferAsset = async (req, res) => {
    try {
        const { newUserId } = req.body;
        const asset = await Asset.findById(req.params.id);

        if (!asset) {
            return res.status(404).json({ message: 'Asset not found' });
        }

        if (asset.status !== 'ASSIGNED') {
            return res.status(400).json({ message: 'Asset is not currently ASSIGNED' });
        }

        const previousHolder = asset.currentHolder;

        // Update asset
        asset.currentHolder = newUserId;

        // Log history
        asset.historyLog.push({
            previousHolder: previousHolder,
            newHolder: newUserId,
            action: 'Internal Shift',
            date: Date.now()
        });

        const updatedAsset = await asset.save();
        res.status(200).json(updatedAsset);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
