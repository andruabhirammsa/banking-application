const User = require('../models/User');
const Account = require('../models/Account');
const Customer = require('../models/Customer');
const { Op } = require('sequelize');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { sendOtpEmail } = require('../config/emailService');

// In-memory store for OTPs (email -> { otp, expiresAt })
const loginOtpStore = new Map();

const register = async (req, res) => {
    try {
        const {
            fullName, email, phone, aadhaar, pan, address, password,
            age, dob, fatherName, motherName, occupation
        } = req.body;

        // Check for duplicate user
        let userExists = await User.findOne({
            where: { [Op.or]: [{ email }, { aadhaar }, { pan }] }
        });
        if (userExists) return res.status(400).json({ message: 'User already exists with these details' });

        // Create user (auth)
        const user = await User.create({ fullName, email, phone, aadhaar, pan, address, password });

        // Create bank account
        const accountNumber = Math.floor(100000000000 + Math.random() * 900000000000).toString();
        await Account.create({ userId: user.id, accountNumber, balance: 500 });

        // Save full customer profile to customers_information
        try {
            await Customer.create({
                name: fullName,
                age: age || null,
                dob: dob || null,
                mobile: phone,
                aadhaar,
                pan,
                address,
                balance: 500,
                motherName: motherName || null,
                fatherName: fatherName || null,
                occupation: occupation || null,
                accountNumber: accountNumber,
            });
        } catch (custErr) {
            // Non-blocking — don't fail registration if customer table insert fails
            console.warn('Customer profile insert warning:', custErr.message);
        }

        res.status(201).json({ message: 'User registered successfully', accountNumber });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ where: { email } });
        if (!user) return res.status(404).json({ message: 'User not found' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes from now

        // Store OTP in memory maps
        loginOtpStore.set(user.email, { otp, expiresAt });

        // Send OTP via email using the emailService
        try {
            await sendOtpEmail(user.email, otp);
        } catch (emailErr) {
            // Email failed — log OTP to console as fallback and continue login flow
            console.error('Failed to send OTP email:', emailErr.message);
            console.warn(`[OTP FALLBACK] OTP for ${user.email}: ${otp}`);
        }

        res.json({ message: 'OTP_REQUIRED', email: user.email });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const requestOtpLogin = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ where: { email } });
        if (!user) return res.status(404).json({ message: 'User not found' });

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes from now

        // Store OTP in memory maps
        loginOtpStore.set(user.email, { otp, expiresAt });

        // Send OTP via email using the emailService
        try {
            await sendOtpEmail(user.email, otp);
        } catch (emailErr) {
            // Email failed — log OTP to console as fallback and continue
            console.error('Failed to send OTP email:', emailErr.message);
            console.warn(`[OTP FALLBACK] OTP for ${user.email}: ${otp}`);
        }

        res.json({ message: 'OTP_SENT_SUCCESSFULLY', email: user.email });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const verifyLoginOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        const store = loginOtpStore.get(email);
        if (!store) {
            return res.status(400).json({ message: 'OTP expired or not requested.' });
        }

        if (Date.now() > store.expiresAt) {
            loginOtpStore.delete(email);
            return res.status(400).json({ message: 'OTP has expired. Please log in again.' });
        }

        if (store.otp !== String(otp).trim()) {
            return res.status(400).json({ message: 'Invalid verification code.' });
        }

        // OTP verified - cleanup store
        loginOtpStore.delete(email);

        // Fetch User and issue JWT
        const user = await User.findOne({ where: { email } });
        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

        res.json({ token, user: { id: user.id, fullName: user.fullName, role: user.role } });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Step 1: check email exists in users table
const checkEmail = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ where: { email } });
        if (!user) return res.status(404).json({ message: 'No account found with this email address.' });
        res.json({ message: 'Account found.' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Step 2: verify DOB against customers_information
const verifyDob = async (req, res) => {
    try {
        const { email, dob } = req.body;
        const user = await User.findOne({ where: { email } });
        if (!user) return res.status(404).json({ message: 'Account not found.' });

        const Customer = require('../models/Customer');
        const customer = await Customer.findOne({ where: { mobile: user.phone } });
        if (!customer) return res.status(404).json({ message: 'Customer record not found. Please contact support.' });

        const storedDob = customer.dob ? String(customer.dob).substring(0, 10) : null;
        const inputDob = String(dob).substring(0, 10);
        if (!storedDob || storedDob !== inputDob)
            return res.status(400).json({ message: 'Date of Birth does not match our records. Please try again.' });

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = Date.now() + 10 * 60 * 1000;

        resetOtpStore.set(email, { otp, expiresAt });

        try {
            await sendOtpEmail(email, otp);
        } catch (emailErr) {
            console.error('Failed to send reset OTP email:', emailErr.message);
            console.warn(`[OTP FALLBACK] Password Reset OTP for ${email}: ${otp}`);
        }

        res.json({ message: 'Identity verified successfully. OTP sent to your email.' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const resetOtpStore = new Map();

const verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        const store = resetOtpStore.get(email);
        if (!store) {
            return res.status(400).json({ message: 'OTP expired or not requested. Please start the password reset process again.' });
        }

        if (Date.now() > store.expiresAt) {
            resetOtpStore.delete(email);
            return res.status(400).json({ message: 'OTP has expired. Please start the password reset process again.' });
        }

        if (store.otp !== String(otp).trim()) {
            return res.status(400).json({ message: 'Invalid OTP. Please try again.' });
        }

        resetOtpStore.delete(email);
        res.json({ message: 'OTP verified successfully.' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Step 3: reset password (called only after DOB verified on client)
const resetPassword = async (req, res) => {
    try {
        const { email, dob, password } = req.body;
        // Re-verify DOB server-side for security
        const user = await User.findOne({ where: { email } });
        if (!user) return res.status(404).json({ message: 'Account not found.' });

        const Customer = require('../models/Customer');
        const customer = await Customer.findOne({ where: { mobile: user.phone } });
        if (!customer) return res.status(404).json({ message: 'Customer record not found.' });

        const storedDob = customer.dob ? String(customer.dob).substring(0, 10) : null;
        const inputDob = String(dob).substring(0, 10);
        if (!storedDob || storedDob !== inputDob)
            return res.status(400).json({ message: 'Identity verification failed.' });

        // Check if new password is same as old
        const isSamePassword = await bcrypt.compare(password, user.password);
        if (isSamePassword) {
            return res.status(400).json({ message: 'New password cannot be the same as your current password.' });
        }

        // Hash and save new password
        const hashed = await bcrypt.hash(password, 10);
        await User.update({ password: hashed }, { where: { email } });

        res.json({ message: 'Password reset successfully!' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { register, login, requestOtpLogin, verifyLoginOtp, checkEmail, verifyDob, verifyOtp, resetPassword, resetOtpStore };
