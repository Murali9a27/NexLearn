/**
 * Promote a user to admin by email.
 * Usage: node scripts/promote-admin.js user@example.com
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');

const run = async () => {
  const email = process.argv[2];
  if (!email) {
    console.error('Usage: node scripts/promote-admin.js <email>');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  const user = await User.findOneAndUpdate(
    { email: email.toLowerCase().trim() },
    { role: 'admin' },
    { new: true }
  );

  if (!user) {
    console.error(`✗ No user found with email: ${email}`);
    process.exit(1);
  }

  console.log(`✓ Promoted ${user.email} to admin`);
  console.log(`  ID: ${user._id}`);
  console.log(`  Name: ${user.name}`);
  console.log('  Log out and log back in to refresh your JWT.');
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error('Error:', err.message);
  process.exit(1);
});
