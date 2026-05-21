const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const Customer = require('../models/Customer');
const { Op } = require('sequelize');
const { sendTransactionAlert } = require('../config/emailService');

// Get account summary
router.get('/summary', authMiddleware, async (req, res) => {
    try {
        const account = await Account.findOne({ where: { userId: req.user.id } });
        if (!account) return res.status(404).json({ message: 'Account not found' });
        res.json(account);
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get full profile (user + customer info)
router.get('/profile', authMiddleware, async (req, res) => {
    try {
        const user = await User.findOne({ where: { id: req.user.id } });
        const account = await Account.findOne({ where: { userId: req.user.id } });
        const customer = await Customer.findOne({ where: { mobile: user.phone } }).catch(() => null);
        res.json({ user, account, customer });
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// Deposit
router.post('/deposit', authMiddleware, async (req, res) => {
    try {
        const { amount, description } = req.body;
        if (!amount || Number(amount) <= 0) return res.status(400).json({ message: 'Invalid amount' });
        const account = await Account.findOne({ where: { userId: req.user.id } });
        if (!account) return res.status(404).json({ message: 'Account not found' });

        const user = await User.findOne({ where: { id: req.user.id } });

        account.balance = Number(account.balance) + Number(amount);
        await account.save();

        const transactionId = 'TXN' + Date.now();
        await Transaction.create({
            fromAccount: 'CASH',
            toAccount: account.accountNumber,
            amount,
            type: 'deposit',
            description: description || 'Cash Deposit',
            transactionId,
        });

        try {
            await sendTransactionAlert({
                type: 'deposit',
                amount,
                transactionId,
                accountNumber: account.accountNumber,
                description: description || 'Cash Deposit',
                date: new Date(),
                userEmail: user.email
            });
        } catch (emailErr) {
            console.error('Email alert failed:', emailErr.message);
        }

        res.json({ message: 'Deposit successful', balance: account.balance, transactionId });
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// Withdraw
router.post('/withdraw', authMiddleware, async (req, res) => {
    try {
        const { amount, description } = req.body;
        if (!amount || Number(amount) <= 0) return res.status(400).json({ message: 'Invalid amount' });
        const account = await Account.findOne({ where: { userId: req.user.id } });
        if (!account) return res.status(404).json({ message: 'Account not found' });
        if (Number(account.balance) < Number(amount)) return res.status(400).json({ message: 'Insufficient balance' });

        const user = await User.findOne({ where: { id: req.user.id } });

        account.balance = Number(account.balance) - Number(amount);
        await account.save();

        const transactionId = 'TXN' + Date.now();
        await Transaction.create({
            fromAccount: account.accountNumber,
            toAccount: 'CASH',
            amount,
            type: 'withdraw',
            description: description || 'Cash Withdrawal',
            transactionId,
        });

        try {
            await sendTransactionAlert({
                type: 'withdraw',
                amount,
                transactionId,
                accountNumber: account.accountNumber,
                description: description || 'Cash Withdrawal',
                date: new Date(),
                userEmail: user.email
            });
        } catch (emailErr) {
            console.error('Email alert failed:', emailErr.message);
        }

        res.json({ message: 'Withdrawal successful', balance: account.balance, transactionId });
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// Transfer money
router.post('/transfer', authMiddleware, async (req, res) => {
    try {
        const { toAccountNumber, amount, description } = req.body;
        const fromAccount = await Account.findOne({ where: { userId: req.user.id } });
        const toAccount = await Account.findOne({ where: { accountNumber: toAccountNumber } });

        if (!fromAccount || !toAccount) return res.status(404).json({ message: 'Account not found' });
        if (Number(fromAccount.balance) < Number(amount)) return res.status(400).json({ message: 'Insufficient balance' });

        const user = await User.findOne({ where: { id: req.user.id } });

        fromAccount.balance = Number(fromAccount.balance) - Number(amount);
        toAccount.balance = Number(toAccount.balance) + Number(amount);
        await fromAccount.save();
        await toAccount.save();

        const transactionId = 'TXN' + Date.now();
        await Transaction.create({ fromAccount: fromAccount.accountNumber, toAccount: toAccountNumber, amount, type: 'transfer', description, transactionId });

        try {
            await sendTransactionAlert({
                type: 'transfer',
                amount,
                transactionId,
                accountNumber: fromAccount.accountNumber,
                description: `Transfer to ${toAccountNumber} - ${description || 'No remarks'}`,
                date: new Date(),
                userEmail: user.email
            });
        } catch (emailErr) {
            console.error('Email alert failed:', emailErr.message);
        }

        res.json({ message: 'Transfer successful', transactionId });
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// Verify account number and return recipient name
router.get('/verify/:accountNumber', authMiddleware, async (req, res) => {
    try {
        const accountNumber = req.params.accountNumber.trim();
        console.log(`Verifying account: [${accountNumber}] (length: ${accountNumber.length})`);

        // Debug: list all customers with their account numbers
        const all = await Customer.findAll({ attributes: ['name', 'accountNumber'] });
        console.log('Available accounts in DB:', all.map(c => `[${c.name}]: [${c.accountNumber}] (${c.accountNumber?.length})`).join(', '));

        const customer = await Customer.findOne({ where: { accountNumber: accountNumber } });
        console.log(`Customer found: ${customer ? customer.name : 'NONE'}`);

        if (!customer) return res.status(404).json({ message: 'Account not found' });
        res.json({ name: customer.name });
    } catch (err) {
        console.error('Verify error:', err);
        res.status(500).json({ message: err.message });
    }
});

// Get transaction history
router.get('/transactions', authMiddleware, async (req, res) => {
    try {
        const account = await Account.findOne({ where: { userId: req.user.id } });
        const transactions = await Transaction.findAll({
            where: { [Op.or]: [{ fromAccount: account.accountNumber }, { toAccount: account.accountNumber }] },
            order: [['createdAt', 'DESC']]
        });
        res.json(transactions);
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// Helper for digital services
const processService = async (req, res, type) => {
    try {
        const { amount, description, provider } = req.body;
        if (!amount || Number(amount) <= 0) return res.status(400).json({ message: 'Invalid amount' });

        const account = await Account.findOne({ where: { userId: req.user.id } });
        if (!account) return res.status(404).json({ message: 'Account not found' });
        if (Number(account.balance) < Number(amount)) return res.status(400).json({ message: 'Insufficient balance' });

        account.balance = Number(account.balance) - Number(amount);
        await account.save();

        const transactionId = 'TXN' + Date.now();
        await Transaction.create({
            fromAccount: account.accountNumber,
            toAccount: provider ? provider.toUpperCase() : type.toUpperCase(),
            amount,
            type: 'withdraw',
            description: description || `${type} Payment`,
            transactionId,
        });

        res.json({ message: `${type} successful`, balance: account.balance, transactionId });
    } catch (err) { res.status(500).json({ message: err.message }); }
};

router.post('/bill-pay', authMiddleware, (req, res) => processService(req, res, 'Bill Pay'));
router.post('/recharge', authMiddleware, (req, res) => processService(req, res, 'Recharge'));
router.post('/insurance', authMiddleware, (req, res) => processService(req, res, 'Insurance'));
router.post('/tax', authMiddleware, (req, res) => processService(req, res, 'Tax'));

module.exports = router;

