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

  // Run daily at 8:00 AM — notify users whose expected return date is today
  cron.schedule('0 8 * * *', async () => {
    try {
      console.log('🔍 Checking for return due today...');
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const todayEnd = new Date();
      todayEnd.setHours(23, 59, 59, 999);

      const dueTodayAllocations = await Allocation.find({
        status: { $in: ['Assigned', 'Pending'] },
        expectedReturnDate: { $gte: todayStart, $lte: todayEnd },
      }).populate('userId', 'name userId').populate('assetId', 'device serialNumber');

      for (const alloc of dueTodayAllocations) {
        // Notify the user
        const existing = await Notification.findOne({
          userId: alloc.userId._id,
          type: 'RETURN_DUE_TODAY',
          'message': { $regex: alloc.assetId?.serialNumber || '' },
          createdAt: { $gte: todayStart },
        });

        if (!existing) {
          await Notification.create({
            userId: alloc.userId._id,
            type: 'RETURN_DUE_TODAY',
            title: '⏰ Asset Return Due Today',
            message: `${alloc.assetId?.device} (${alloc.assetId?.serialNumber}) is due for return today. Please return it promptly.`,
            link: '/my-assets',
          });
        }
      }

      console.log(`📋 Found ${dueTodayAllocations.length} allocations due today`);
    } catch (error) {
      console.error('Due today check error:', error.message);
    }
  });

  // Run daily at 9:30 AM — check overdue asset returns (past expected return date)
  cron.schedule('30 9 * * *', async () => {
    try {
      console.log('🔍 Checking overdue returns...');
      const overdueAllocations = await Allocation.find({
        status: { $in: ['Assigned', 'Pending'] },
        expectedReturnDate: { $ne: null, $lt: new Date() },
      }).populate('userId', 'name userId').populate('assetId', 'device serialNumber');

      const admins = await User.find({ role: 'admin' });

      for (const alloc of overdueAllocations) {
        // Notify admins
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

        // Also notify the user
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const userExisting = await Notification.findOne({
          userId: alloc.userId._id,
          type: 'OVERDUE_RETURN',
          'message': { $regex: alloc.assetId?.serialNumber || '' },
          createdAt: { $gte: today },
        });

        if (!userExisting) {
          await Notification.create({
            userId: alloc.userId._id,
            type: 'OVERDUE_RETURN',
            title: '🔴 Overdue Asset Return',
            message: `${alloc.assetId?.device} (${alloc.assetId?.serialNumber}) is overdue for return. Please return it immediately.`,
            link: '/my-assets',
          });
        }
      }

      console.log(`📋 Found ${overdueAllocations.length} overdue returns`);
    } catch (error) {
      console.error('Overdue check error:', error.message);
    }
  });
};

export default startScheduledTasks;
