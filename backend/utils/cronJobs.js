const cron = require('node-cron');
const User = require('../models/User');
const Listing = require('../models/Listing');

const setupCronJobs = () => {
  // Check for expired plans every day at midnight
  cron.schedule('0 0 * * *', async () => {
    console.log('Running plan expiry check...');
    try {
      const now = new Date();

      const expiredUsers = await User.find({
        plan: { $ne: 'basic' },
        planExpiresAt: { $lte: now },
      });

      for (const user of expiredUsers) {
        user.plan = 'basic';
        user.planExpiresAt = null;
        await user.save({ validateBeforeSave: false });
        console.log(`User ${user.email} plan downgraded to basic`);
      }

      await Listing.updateMany(
        {
          plan: { $ne: 'basic' },
          planExpiresAt: { $lte: now },
        },
        {
          plan: 'basic',
          isFeatured: false,
          planExpiresAt: null,
        }
      );

      console.log('Plan expiry check completed');
    } catch (error) {
      console.error('Cron job error:', error.message);
    }
  });
};

module.exports = setupCronJobs;
