import { DataTypes } from 'sequelize';
import sequelize from '../db.js';

const Price = sequelize.define('Price', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  service: { type: DataTypes.STRING, allowNull: false },
  price: { type: DataTypes.STRING, allowNull: false },
}, {
  tableName: 'prices', // ensure lowercase to match actual table
  timestamps: false,
});

export default Price;
