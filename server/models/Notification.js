import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: [
        'ASSET_ASSIGNED',
        'ASSET_RETURNED',
        'RETURN_INITIATED',
        'RETURN_DUE_TODAY',
        'WARRANTY_EXPIRING',
        'OVERDUE_RETURN',
        'TICKET_CREATED',
        'TICKET_UPDATED',
        'TICKET_RESOLVED',
        'REQUEST_SUBMITTED',
        'REQUEST_APPROVED',
        'REQUEST_REJECTED',
        'MAINTENANCE_ALERT',
        'SYSTEM',
      ],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    read: {
      type: Boolean,
      default: false,
    },
    link: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

// Index for efficient querying
notificationSchema.index({ userId: 1, read: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
