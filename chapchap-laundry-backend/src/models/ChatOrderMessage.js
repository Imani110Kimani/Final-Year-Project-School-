import { DataTypes } from 'sequelize';
import sequelize from '../db.js';
import User from './User.js';

const ChatOrderMessage = sequelize.define('ChatOrderMessage', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  userId: { type: DataTypes.INTEGER, allowNull: false },
  step: { type: DataTypes.STRING, allowNull: false }, // e.g. 'service', 'date', etc.
  message: { type: DataTypes.TEXT, allowNull: false },
  isBot: { type: DataTypes.BOOLEAN, defaultValue: false },
  orderId: { type: DataTypes.INTEGER, allowNull: true }, // Link to created order if completed
}, {
  tableName: 'chat_order_messages',
  timestamps: true,
});

ChatOrderMessage.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(ChatOrderMessage, { foreignKey: 'userId' });

export default ChatOrderMessage;
