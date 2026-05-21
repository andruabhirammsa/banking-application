const express = require('express');
const router = express.Router();
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

// View all customers
router.get('/customers', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const customers = await User.findAll({
            where: { role: 'customer' },
            attributes: { exclude: ['password'] }
        });
        res.json(customers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update customer status (Approve/Freeze)
router.patch('/customer/:id/status', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { status } = req.body;
        const user = await User.findByPk(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.status = status;
        await user.save();

        res.json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// View all transactions
router.get('/transactions', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const transactions = await Transaction.findAll({
            order: [['createdAt', 'DESC']]
        });
        res.json(transactions);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
