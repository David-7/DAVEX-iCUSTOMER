const User = require('../models/User');
const logger = require('./logger');

const seedDefaultAdmin = async () => {
  try {
    const adminExists = await User.findOne({ role: 'admin' });
    if (adminExists) {
      logger.info(`Default admin exists: ${adminExists.systemId}`);
      return;
    }

    const systemId = await User.generateSystemId('admin');

    await User.create({
      systemId,
      name: 'System Administrator',
      email: 'admin@davex.com',
      passwordHash: 'Admin@2024',
      role: 'admin',
      status: 'active',
    });

    logger.info(`Default admin created | System ID: ${systemId} | Password: Admin@2024`);
    console.log(`\n========================================`);
    console.log(`  DEFAULT ADMIN CREATED`);
    console.log(`  System ID: ${systemId}`);
    console.log(`  Password: Admin@2024`);
    console.log(`  CHANGE PASSWORD IMMEDIATELY`);
    console.log(`========================================\n`);
  } catch (error) {
    logger.error(`Seed admin error: ${error.message}`);
  }
};

module.exports = seedDefaultAdmin;
