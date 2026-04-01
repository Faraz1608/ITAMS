import mongoose from 'mongoose';

const assetSchema = new mongoose.Schema(
  {
    serialNumber: {
      type: String,
      required: [true, 'Serial number is required'],
      unique: true,
      trim: true,
    },
    device: {
      type: String,
      required: [true, 'Device name is required'],
      trim: true,
    },
    deviceType: {
      type: String,
      enum: ['Laptop', 'Desktop', 'Monitor', 'Printer', 'Phone', 'Tablet', 'Other'],
      default: 'Laptop',
    },
    configuration: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    status: {
      type: String,
      enum: ['Available', 'Assigned', 'Maintenance'],
      default: 'Available',
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    department: {
      type: String,
      enum: ['IT', 'HR', 'Finance', 'Marketing', 'Admin', 'Support', ''],
      default: '',
    },
    warrantyExpiry: {
      type: Date,
      default: null,
    },
    // ── Lifecycle & Procurement Fields ──
    purchaseDate: {
      type: Date,
      default: null,
    },
    purchaseCost: {
      type: Number,
      default: 0,
    },
    vendor: {
      type: String,
      trim: true,
      default: '',
    },
    invoiceNumber: {
      type: String,
      trim: true,
      default: '',
    },
    depreciationRate: {
      type: Number,
      default: 20, // 20% annual depreciation (industry standard for IT equipment)
    },
    lifecycleStatus: {
      type: String,
      enum: ['Procurement', 'In Stock', 'Deployed', 'Maintenance', 'Retired', 'Disposed'],
      default: 'In Stock',
    },
    location: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      default: '',
    },
    endOfLife: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Virtual: current book value based on depreciation
assetSchema.virtual('currentValue').get(function () {
  if (!this.purchaseDate || !this.purchaseCost) return this.purchaseCost || 0;
  const years = (Date.now() - this.purchaseDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
  const rate = (this.depreciationRate || 20) / 100;
  const value = this.purchaseCost * Math.pow(1 - rate, years);
  return Math.max(0, Math.round(value));
});

assetSchema.set('toJSON', { virtuals: true });
assetSchema.set('toObject', { virtuals: true });

const Asset = mongoose.model('Asset', assetSchema);
export default Asset;
