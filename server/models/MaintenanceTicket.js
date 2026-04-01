import mongoose from 'mongoose';

const maintenanceTicketSchema = new mongoose.Schema(
  {
    ticketId: {
      type: String,
      unique: true,
    },
    assetId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Asset',
      required: [true, 'Asset is required'],
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Reporter is required'],
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    issueType: {
      type: String,
      enum: ['Hardware', 'Software', 'Network', 'Performance', 'Other'],
      required: [true, 'Issue type is required'],
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    status: {
      type: String,
      enum: ['Open', 'In Progress', 'Resolved', 'Closed'],
      default: 'Open',
    },
    resolution: {
      type: String,
      default: '',
    },
    cost: {
      type: Number,
      default: 0,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Auto-generate ticketId
maintenanceTicketSchema.pre('save', async function (next) {
  if (!this.ticketId) {
    const count = await mongoose.model('MaintenanceTicket').countDocuments();
    this.ticketId = `TKT${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

maintenanceTicketSchema.index({ status: 1 });
maintenanceTicketSchema.index({ reportedBy: 1 });
maintenanceTicketSchema.index({ assetId: 1 });

const MaintenanceTicket = mongoose.model('MaintenanceTicket', maintenanceTicketSchema);
export default MaintenanceTicket;
