import { DataTypes } from 'sequelize';
import sequelize from '../db.js';

const User = sequelize.define('users', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  phone: { type: DataTypes.STRING, allowNull: true },
  profilePic: { type: DataTypes.STRING, allowNull: true }, // URL or path to profile picture
  resetToken: { type: DataTypes.STRING, allowNull: true },
  resetTokenExpiry: { type: DataTypes.BIGINT, allowNull: true },
  role: { type: DataTypes.STRING, allowNull: false, defaultValue: 'customer' }, // 'admin' or 'customer'
}, {
  tableName: 'users', // Explicitly set table name to lowercase plural
  timestamps: true
});

export default User;