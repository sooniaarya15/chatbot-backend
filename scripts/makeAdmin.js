require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

(async () => {
  const email = process.argv[2];
  if (!email) {
    console.log('Usage: node scripts/makeAdmin.js user@example.com');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGO_URI);
  const u = await User.findOneAndUpdate({ email: email.toLowerCase() }, { role: 'admin' }, { new: true });
  console.log(u ? `${u.email} is now an admin` : 'User not found');
  await mongoose.disconnect();
})();