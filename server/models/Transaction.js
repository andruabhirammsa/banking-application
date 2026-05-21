const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Transaction = sequelize.define('Transaction', {
    fromAccount: {
        type: DataTypes.STRING,
    },
    toAccount: {
        type: DataTypes.STRING,
        allowNull: false
    },
    amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false
    },
    type: {
        type: DataTypes.ENUM('transfer', 'deposit', 'withdraw'),
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('success', 'failed', 'pending'),
        defaultValue: 'success'
    },
    description: {
        type: DataTypes.STRING
    },
    transactionId: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false
    },
    createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'transactions',
    timestamps: false
});

module.exports = Transaction;
