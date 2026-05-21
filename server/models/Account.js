const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');

const Account = sequelize.define('Account', {
    accountNumber: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    ifsc: {
        type: DataTypes.STRING,
        defaultValue: 'KISN0001234'
    },
    balance: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0
    },
    accountType: {
        type: DataTypes.ENUM('savings', 'current'),
        defaultValue: 'savings'
    },
    status: {
        type: DataTypes.ENUM('active', 'closed', 'frozen'),
        defaultValue: 'active'
    }
}, {
    tableName: 'accounts',
    timestamps: false
});

// Relationships
User.hasOne(Account, { foreignKey: 'userId', onDelete: 'CASCADE' });
Account.belongsTo(User, { foreignKey: 'userId' });

module.exports = Account;
