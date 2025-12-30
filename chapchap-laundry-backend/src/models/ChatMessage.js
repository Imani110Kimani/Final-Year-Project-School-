import { DataTypes } from 'sequelize';
import sequelize from '../db.js';

const ChatMessage = sequelize.define('ChatMessage', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  userId: { type: DataTypes.INTEGER, allowNull: true },
  sender: { type: DataTypes.STRING, allowNull: false }, // 'user' or 'bot'
  message: { type: DataTypes.TEXT, allowNull: false },
  createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  resolved: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }, // false if flagged as unresolved
}, {
  tableName: 'chat_messages',
  timestamps: false
});

export default ChatMessage;
