import mongoose from 'mongoose';

const assetSchema = new mongoose.Schema(
  {
    serialNumber: {
      type: String,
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

assetSchema.set('toJSON', { virtuals: true });
assetSchema.set('toObject', { virtuals: true });

const Asset = mongoose.model('Asset', assetSchema);
export default Asset;
