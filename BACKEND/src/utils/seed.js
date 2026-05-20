require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Department = require('../models/Department');
const logger = require('./logger');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // --- Departments ---
    const departments = [
      { name: 'General Services', branchCode: 'PRE4', description: 'General customer support and inquiries' },
      { name: 'Technical Support', branchCode: 'PRE4', description: 'Technical troubleshooting and IT support' },
      { name: 'Billing & Accounts', branchCode: 'PRE4', description: 'Billing, payments, and account management' },
      { name: 'Registration', branchCode: 'PRE4', description: 'New customer registration and onboarding' },
    ];

    for (const dept of departments) {
      const exists = await Department.findOne({ name: dept.name });
      if (!exists) {
        await Department.create(dept);
        console.log(`  Department created: ${dept.name}`);
      } else {
        console.log(`  Department exists: ${dept.name}`);
      }
    }

    // --- Users ---
    const users = [
      { name: 'System Administrator', email: 'admin@davex.com', password: 'Admin@2026', role: 'admin', department: 'General Services', deskNumber: null },
      { name: 'Jane Receptionist', email: 'jane@davex.com', password: 'Recept@2024', role: 'receptionist', department: 'Registration', deskNumber: null },
      { name: 'David Agent', email: 'david@davex.com', password: 'Agent@2024', role: 'support_agent', department: 'Technical Support', deskNumber: 1 },
      { name: 'Sarah Agent', email: 'sarah@davex.com', password: 'Agent@2024', role: 'support_agent', department: 'General Services', deskNumber: 2 },
      { name: 'Mike Agent', email: 'mike@davex.com', password: 'Agent@2024', role: 'support_agent', department: 'Billing & Accounts', deskNumber: 3 },
      { name: 'Lisa Moderator', email: 'lisa@davex.com', password: 'Moder@2024', role: 'moderator', department: 'General Services', deskNumber: null },
      { name: 'Tom Supervisor', email: 'tom@davex.com', password: 'Super@2024', role: 'supervisor', department: 'General Services', deskNumber: null },
    ];

    console.log('\n--- Seeding Users ---');
    const createdUsers = [];

    for (const u of users) {
      const exists = await User.findOne({ email: u.email });
      if (exists) {
        console.log(`  User exists: ${exists.systemId} (${u.name}) - ${u.role}`);
        createdUsers.push({ ...u, systemId: exists.systemId });
        continue;
      }

      const systemId = await User.generateSystemId(u.role);
      await User.create({
        systemId,
        name: u.name,
        email: u.email,
        passwordHash: u.password,
        role: u.role,
        department: u.department,
        deskNumber: u.deskNumber,
        status: 'active',
      });

      createdUsers.push({ ...u, systemId });
      console.log(`  User created: ${systemId} (${u.name}) - ${u.role}`);
    }

    // --- Summary ---
    console.log('\n========================================');
    console.log('  DAVEX iCUSTOMER - SEED COMPLETE');
    console.log('========================================');
    console.log('\n  LOGIN CREDENTIALS:');
    console.log('  ─────────────────────────────────────');
    for (const u of createdUsers) {
      console.log(`  ${u.role.toUpperCase().padEnd(16)} | ID: ${u.systemId.padEnd(10)} | PW: ${u.password}`);
    }
    console.log('  ─────────────────────────────────────');
    console.log('\n  DEPARTMENTS:');
    for (const d of departments) {
      console.log(`  - ${d.name} (${d.branchCode})`);
    }
    console.log('\n========================================\n');

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
};

seedData();
