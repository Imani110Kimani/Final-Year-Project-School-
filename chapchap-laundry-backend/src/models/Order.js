import { DataTypes } from 'sequelize';
import sequelize from '../db.js';
import User from './User.js';

const Order = sequelize.define('Order', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  service: { type: DataTypes.STRING, allowNull: false },
  type: { type: DataTypes.STRING, allowNull: false },
  status: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 }, // 1: Pending, 2: In Progress, 3: Completed
  date: { type: DataTypes.DATEONLY, allowNull: false },
  time: { type: DataTypes.STRING, allowNull: false },
  location: { type: DataTypes.STRING, allowNull: false },
  price: { type: DataTypes.STRING, allowNull: true },
  completedAmount: { type: DataTypes.STRING, allowNull: true }, // Amount at completion
  paidAmount: { type: DataTypes.STRING, allowNull: true, defaultValue: '0' }, // Track part payments
}, {
  tableName: 'orders',
  timestamps: true,
});

export default Order;
