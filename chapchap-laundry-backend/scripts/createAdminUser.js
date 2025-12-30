// Run this script with: node scripts/createAdminUser.js
// It will create an admin user with email admin@chapchap.com and password Admin@1234

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { User } = require('../src/models');
const sequelize = require('../src/db');

async function createAdmin() {
  await sequelize.authenticate();
  const password = 'Admin@1234';
  const hash = await bcrypt.hash(password, 10);
  const [user, created] = await User.findOrCreate({
    where: { email: 'admin@chapchap.com' },
    defaults: {
      name: 'Admin',
      email: 'admin@chapchap.com',
      password: hash,
      phone: '0700000000',
      role: 'admin',
    },
  });
  if (created) {
    console.log('Admin user created:', user.email);
  } else {
    user.password = hash;
    user.role = 'admin';
    await user.save();
    console.log('Admin user updated:', user.email);
  }
  await sequelize.close();
}

createAdmin().catch(err => {
  console.error('Error creating admin user:', err);
  sequelize.close();
});
