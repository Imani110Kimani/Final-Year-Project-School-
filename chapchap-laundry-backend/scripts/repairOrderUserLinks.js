
// Load environment variables from .env
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

// Script to repair Order-User links for all orders
// - For each order, if userId is missing or invalid, assign to a valid user (admin or first user found)
// - Logs changes for review

const { Order, User, sequelize } = require('../src/models');

async function repairOrderUserLinks() {
  await sequelize.authenticate();
  const users = await User.findAll();
  if (users.length === 0) {
    console.error('No users found in the database. Cannot repair links.');
    return;
  }
  const fallbackUser = users[0]; // Use the first user as fallback
  const orders = await Order.findAll();
  let repaired = 0;
  for (const order of orders) {
    let needsRepair = false;
    if (!order.userId) {
      needsRepair = true;
    } else {
      const user = users.find(u => u.id === order.userId);
      if (!user) needsRepair = true;
    }
    if (needsRepair) {
      console.log(`Repairing order #${order.id}: setting userId to ${fallbackUser.id} (${fallbackUser.email})`);
      order.userId = fallbackUser.id;
      await order.save();
      repaired++;
    }
  }
  console.log(`Repair complete. ${repaired} orders repaired.`);
  await sequelize.close();
}

repairOrderUserLinks().catch(console.error);
