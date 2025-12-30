import { DataTypes } from 'sequelize';
import sequelize from '../db.js';

const Notification = sequelize.define('Notification', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  message: { type: DataTypes.STRING, allowNull: false },
  type: { type: DataTypes.STRING, allowNull: false, defaultValue: 'announcement' }, // announcement, email, sms
  recipients: { type: DataTypes.STRING, allowNull: true }, // comma-separated user emails or 'all'
  sentAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  status: { type: DataTypes.STRING, allowNull: false, defaultValue: 'sent' }, // sent, failed
}, {
  tableName: 'notifications',
  timestamps: false
});

export default Notification;
