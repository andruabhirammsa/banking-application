const nodemailer = require('nodemailer');
const dotenv = require('dotenv');

dotenv.config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

/**
 * Sends a transaction alert email
 * @param {Object} details - { type, amount, transactionId, accountNumber, description, date }
 */
const sendTransactionAlert = async (details) => {
    const { type, amount, transactionId, accountNumber, description, date, userEmail } = details;

    // Formatting currency
    const fmtAmt = Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 2 });

    const mailOptions = {
        from: `"Kisan Bank Alerts" <${process.env.EMAIL_USER}>`,
        to: userEmail || process.env.EMAIL_USER,
        subject: `Transaction Alert: ${type.toUpperCase()} - Kisan Bank`,
        html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; border-radius: 15px; padding: 25px; background-color: #ffffff;">
                <div style="text-align: center; margin-bottom: 25px;">
                    <h1 style="color: #2563eb; margin: 0;">KISAN BANK</h1>
                    <p style="color: #64748b; font-size: 12px; margin-top: 5px;">Secure Digital Banking</p>
                </div>
                
                <div style="background-color: ${type === 'deposit' ? '#f0fdf4' : '#fef2f2'}; border-radius: 12px; padding: 20px; margin-bottom: 25px;">
                    <p style="margin: 0; font-size: 14px; color: #64748b; text-transform: uppercase; font-weight: bold; letter-spacing: 0.1em;">
                        Transaction ${type === 'deposit' ? 'Credit' : 'Debit'}
                    </p>
                    <h2 style="margin: 10px 0; font-size: 32px; color: ${type === 'deposit' ? '#15803d' : '#b91c1c'};">
                        ₹${fmtAmt}
                    </h2>
                    <p style="margin: 0; font-size: 14px; color: #64748b;">
                        Transaction ID: <span style="font-family: monospace; font-weight: bold;">${transactionId}</span>
                    </p>
                </div>
                
                <div style="margin-bottom: 25px;">
                    <table style="width: 100%; border-collapse: collapse;">
                        <tr>
                            <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #64748b; font-size: 14px;">Date & Time</td>
                            <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #1e293b; font-size: 14px; font-weight: bold; text-align: right;">${new Date(date).toLocaleString('en-IN')}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #64748b; font-size: 14px;">Account Number</td>
                            <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #1e293b; font-size: 14px; font-weight: bold; text-align: right;">****${accountNumber.slice(-4)}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #64748b; font-size: 14px;">Description</td>
                            <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #1e293b; font-size: 14px; font-weight: bold; text-align: right;">${description || 'General Transaction'}</td>
                        </tr>
                    </table>
                </div>
                
                <div style="font-size: 12px; color: #94a3b8; text-align: center; border-top: 1px solid #eee; padding-top: 20px;">
                    <p>This is an automated message. Please do not reply to this email.</p>
                    <p>© 2026 Kisan Bank Limited. All rights reserved.</p>
                    <div style="margin-top: 10px;">
                        <span style="padding: 0 10px; border-right: 1px solid #94a3b8;">Secure</span>
                        <span style="padding: 0 10px; border-right: 1px solid #94a3b8;">Reliable</span>
                        <span style="padding: 0 10px;">Fast</span>
                    </div>
                </div>
            </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`Email alert sent successfully for TXN: ${transactionId} to ${userEmail || process.env.EMAIL_USER}`);
    } catch (error) {
        console.error(`FAILED to send email alert for TXN: ${transactionId}. Error:`, error.message);
        throw error;
    }
};

/**
 * Sends an OTP email for login verification
 * @param {string} email - The user's email
 * @param {string} otp - The 6-digit OTP code
 */
const sendOtpEmail = async (email, otp) => {
    // Always log OTP in development for easy debugging
    if (process.env.NODE_ENV !== 'production') {
        console.log(`\n========================================`);
        console.log(`  OTP for ${email}: ${otp}`);
        console.log(`========================================\n`);
    }

    const mailOptions = {
        from: `"Kisan Bank Security" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: `Your Login Verification Code: ${otp}`,
        html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; border-radius: 15px; padding: 25px; background-color: #ffffff;">
                <div style="text-align: center; margin-bottom: 25px;">
                    <h1 style="color: #2563eb; margin: 0;">KISAN BANK</h1>
                    <p style="color: #64748b; font-size: 12px; margin-top: 5px;">Secure Digital Banking</p>
                </div>
                
                <div style="background-color: #f8fafc; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 25px;">
                    <p style="margin: 0 0 10px; font-size: 16px; color: #475569;">Your verification code is:</p>
                    <h2 style="margin: 0; font-size: 42px; letter-spacing: 0.2em; color: #1e293b;">${otp}</h2>
                    <p style="margin: 15px 0 0; font-size: 13px; color: #94a3b8;">This code will expire in 10 minutes. Do not share this code with anyone.</p>
                </div>
                
                <div style="font-size: 12px; color: #94a3b8; text-align: center; border-top: 1px solid #eee; padding-top: 20px;">
                    <p>If you did not request this login attempt, please secure your account immediately.</p>
                    <p>© 2026 Kisan Bank Limited. All rights reserved.</p>
                </div>
            </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`OTP email sent to ${email} successfully`);
    } catch (error) {
        console.error(`FAILED to send OTP email to ${email}:`, error.message);
        // Don't throw - let login continue even if email fails
        // The OTP is already logged to console above for development
    }
};

module.exports = { sendTransactionAlert, sendOtpEmail };
