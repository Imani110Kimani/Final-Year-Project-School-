import { DataTypes } from 'sequelize';
import sequelize from '../db.js';

const Setting = sequelize.define('Setting', {
  key: { type: DataTypes.STRING, primaryKey: true },
  value: { type: DataTypes.TEXT, allowNull: false },
}, {
  tableName: 'settings',
  timestamps: false
});

export default Setting;
