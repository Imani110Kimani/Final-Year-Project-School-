// Script to convert all order statuses to numbers: 1 (Pending), 2 (In Progress), 3 (Completed)
const { Order } = require('./src/models');

async function migrateOrderStatus() {
  const statusMap = {
    'Pending': 1,
    'In Progress': 2,
    'Completed': 3
  };
  const orders = await Order.findAll();
  for (const order of orders) {
    if (typeof order.status === 'string' && statusMap[order.status]) {
      order.status = statusMap[order.status];
      await order.save();
      console.log(`Order #${order.id} status updated to ${order.status}`);
    }
  }
  console.log('Order status migration complete.');
}

migrateOrderStatus().catch(console.error);
