// Migration: Change status column in orders table from ENUM/string to INTEGER
'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Remove ENUM constraint if exists (Postgres), then change to INTEGER
    // For MySQL/SQLite, just change type
    await queryInterface.changeColumn('orders', 'status', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 1,
    });
  },
  down: async (queryInterface, Sequelize) => {
    // Revert to ENUM if needed (adjust as per your original ENUM values)
    await queryInterface.changeColumn('orders', 'status', {
      type: Sequelize.ENUM('Pending', 'In Progress', 'Completed'),
      defaultValue: 'Pending',
      allowNull: false,
    });
  },
};
