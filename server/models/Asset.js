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
      cpu: { type: String, trim: true },
      ram: { type: String, trim: true },
      storage: { type: String, trim: true },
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
  },
  { timestamps: true }
);

const Asset = mongoose.model('Asset', assetSchema);
export default Asset;
