const cron = require('node-cron');
const Ticket = require('../models/Ticket');
const logger = require('../utils/logger');

const startArchiveJob = () => {
  // Run at midnight every day
  cron.schedule('0 0 * * *', async () => {
    try {
      const now = new Date();
      const result = await Ticket.updateMany(
        {
          archived: false,
          expiresAt: { $lt: now },
        },
        {
          $set: { archived: true, status: 'CLOSED' },
        }
      );

      logger.info(`Ticket archive job: ${result.modifiedCount} tickets archived at ${now.toISOString()}`);
    } catch (error) {
      logger.error(`Ticket archive job error: ${error.message}`);
    }
  });

  logger.info('Ticket archiver cron job initialized');
};

module.exports = startArchiveJob;
