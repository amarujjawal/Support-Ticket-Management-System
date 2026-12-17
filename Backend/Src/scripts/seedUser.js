require('dotenv').config({ path: require('node:path').resolve(__dirname, '../../.env') });
const bcrypt = require('bcryptjs');
const connectDatabase = require('../config/database');
const User = require('../models/User');

async function seedTestUser() {
  await connectDatabase();
  const email = (process.env.TEST_USER_EMAIL || 'demo@supportdesk.com').trim().toLowerCase();
  const password = process.env.TEST_USER_PASSWORD || 'Demo123!';
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    console.log(`Test user ${email} already exists; no changes made.`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await User.create({ email, passwordHash });
  console.log(`Created test user ${email}.`);
}

seedTestUser()
  .catch((error) => {
    console.error('Unable to seed test user:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await require('mongoose').disconnect();
  });
