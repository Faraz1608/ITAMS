import cron from 'node-cron';
import Asset from '../models/Asset.js';
import Allocation from '../models/Allocation.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';

const startScheduledTasks = () => {
  console.log('⏰ Scheduled tasks initialized');

  // Run daily at 9:00 AM — check warranty expirations
  cron.schedule('0 9 * * *', async () => {
    try {
      console.log('🔍 Checking warranty expirations...');
      const now = new Date();
      const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

      // Assets expiring within 30 days
      const expiringAssets = await Asset.find({
        warrantyExpiry: { $gte: now, $lte: thirtyDaysFromNow },
      });

      const admins = await User.find({ role: 'admin' });

      for (const asset of expiringAssets) {
        const daysLeft = Math.ceil((asset.warrantyExpiry - now) / (1000 * 60 * 60 * 24));
        const isUrgent = asset.warrantyExpiry <= sevenDaysFromNow;

        for (const admin of admins) {
          // Check if notification already exists today
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const existing = await Notification.findOne({
            userId: admin._id,
            type: 'WARRANTY_EXPIRING',
            'message': { $regex: asset.serialNumber },
            createdAt: { $gte: today },
          });

          if (!existing) {
            await Notification.create({
              userId: admin._id,
              type: 'WARRANTY_EXPIRING',
              title: isUrgent ? '⚠️ Warranty Expiring Soon!' : 'Warranty Expiry Notice',
              message: `${asset.device} (${asset.serialNumber}) warranty expires in ${daysLeft} days`,
              link: '/assets',
            });
          }
        }
      }

      console.log(`📋 Found ${expiringAssets.length} assets with expiring warranties`);
    } catch (error) {
      console.error('Warranty check error:', error.message);
    }
  });

  // Run daily at 9:30 AM — check overdue asset returns
  cron.schedule('30 9 * * *', async () => {
    try {
      console.log('🔍 Checking overdue returns...');
      const overdueAllocations = await Allocation.find({
        status: 'Pending',
        returnDate: { $lt: new Date() },
      }).populate('userId', 'name userId').populate('assetId', 'device serialNumber');

      const admins = await User.find({ role: 'admin' });

      for (const alloc of overdueAllocations) {
        for (const admin of admins) {
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const existing = await Notification.findOne({
            userId: admin._id,
            type: 'OVERDUE_RETURN',
            'message': { $regex: alloc.assetId?.serialNumber || '' },
            createdAt: { $gte: today },
          });

          if (!existing) {
            await Notification.create({
              userId: admin._id,
              type: 'OVERDUE_RETURN',
              title: '🔴 Overdue Asset Return',
              message: `${alloc.assetId?.device} (${alloc.assetId?.serialNumber}) return from ${alloc.userId?.name} is overdue`,
              link: '/allocations',
            });
          }
        }
      }

      console.log(`📋 Found ${overdueAllocations.length} overdue returns`);
    } catch (error) {
      console.error('Overdue check error:', error.message);
    }
  });
};

export default startScheduledTasks;
