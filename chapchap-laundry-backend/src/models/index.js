import User from './User.js';
import Order from './Order.js';
import Price from './Price.js';
import Faq from './Faq.js';
import Notification from './Notification.js';
import ChatMessage from './ChatMessage.js';
import Setting from './Setting.js';
import ChatOrderMessage from './ChatOrderMessage.js';
import sequelize from '../db.js';

// Set up associations AFTER all models are loaded
Order.belongsTo(User, { foreignKey: 'userId', as: 'User' });
User.hasMany(Order, { foreignKey: 'userId' });

export { User, Order, Price, Faq, Notification, ChatMessage, Setting, ChatOrderMessage, sequelize };
