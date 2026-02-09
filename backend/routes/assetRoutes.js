import express from 'express';
import { createAsset, getAssets, assignAsset, transferAsset } from '../controllers/assetController.js';

const router = express.Router();

router.route('/')
    .post(createAsset)
    .get(getAssets);

router.put('/:id/assign', assignAsset);
router.put('/:id/transfer', transferAsset);

export default router;
