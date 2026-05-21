const express = require('express');
const { register, login, requestOtpLogin, verifyLoginOtp, checkEmail, verifyDob, verifyOtp, resetPassword } = require('../controllers/authController');
const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/request-otp-login', requestOtpLogin);
router.post('/verify-login-otp', verifyLoginOtp);
router.post('/forgot-check-email', checkEmail);
router.post('/forgot-verify-dob', verifyDob);
router.post('/forgot-verify-otp', verifyOtp);
router.post('/reset-password', resetPassword);

module.exports = router;
