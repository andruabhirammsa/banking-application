const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Customer = sequelize.define('Customer', {
    // Auto-increment primary key
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    name: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true,
    },
    age: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    dob: {
        type: DataTypes.DATEONLY,
        allowNull: true,
        comment: 'Date of Birth (YYYY-MM-DD)',
    },
    mobile: {
        type: DataTypes.STRING(15),
        allowNull: false,
        unique: true,
    },
    aadhaar: {
        type: DataTypes.STRING(12),
        allowNull: false,
        unique: true,
        comment: '12-digit Aadhaar number',
    },
    pan: {
        type: DataTypes.STRING(10),
        allowNull: false,
        unique: true,
        comment: '10-character PAN number',
    },
    address: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    balance: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0.00,
        allowNull: false,
        comment: 'Account balance in INR',
    },
    motherName: {
        type: DataTypes.STRING(150),
        allowNull: true,
    },
    fatherName: {
        type: DataTypes.STRING(150),
        allowNull: true,
    },
    occupation: {
        type: DataTypes.STRING(100),
        allowNull: true,
        comment: 'e.g. Farmer, Agriculture, Business',
    },
    accountNumber: {
        type: DataTypes.STRING(20),
        allowNull: true,
        unique: true,
    },
}, {
    tableName: 'customers_information',
    timestamps: false,
});

module.exports = Customer;
