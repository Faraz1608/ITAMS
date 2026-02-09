import mongoose from 'mongoose';

const assetSchema = new mongoose.Schema({
    assetID: {
        type: String,
        required: true,
        unique: true
    },
    category: {
        type: String, // Can be ObjectId if strictly linking to Category model
        required: true
    },
    model: {
        type: String,
        required: true
    },
    purchaseDate: {
        type: Date,
        required: true
    },
    warrantyStatus: {
        type: String
    },
    status: {
        type: String,
        enum: ['STOCK', 'ASSIGNED', 'SCRAP'],
        default: 'STOCK'
    },
    currentHolder: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    historyLog: [{
        previousHolder: { type: String }, // storing name or ID for easier access
        newHolder: { type: String },
        action: { type: String },
        date: { type: Date, default: Date.now }
    }]
}, { timestamps: true });

const Asset = mongoose.model('Asset', assetSchema);
export default Asset;
