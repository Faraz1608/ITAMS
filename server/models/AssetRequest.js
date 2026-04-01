import mongoose from 'mongoose';

const assetRequestSchema = new mongoose.Schema(
  {
    requestId: {
      type: String,
      unique: true,
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Requester is required'],
    },
    assetType: {
      type: String,
      enum: ['Laptop', 'Desktop', 'Monitor', 'Printer', 'Phone', 'Tablet', 'Other'],
      required: [true, 'Asset type is required'],
    },
    justification: {
      type: String,
      required: [true, 'Justification is required'],
    },
    specifications: {
      type: String,
      default: '',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium',
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Fulfilled'],
      default: 'Pending',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewNotes: {
      type: String,
      default: '',
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Auto-generate requestId
assetRequestSchema.pre('save', async function (next) {
  if (!this.requestId) {
    const count = await mongoose.model('AssetRequest').countDocuments();
    this.requestId = `REQ${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

assetRequestSchema.index({ requestedBy: 1 });
assetRequestSchema.index({ status: 1 });

const AssetRequest = mongoose.model('AssetRequest', assetRequestSchema);
export default AssetRequest;
