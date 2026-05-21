const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');

function generateRef() {
    const year = new Date().getFullYear();
    const rand = Math.floor(100000 + Math.random() * 900000);
    return `KB-${year}-${rand}`;
}

router.post('/apply', async (req, res) => {
    const { fullName, email, phone, address, loanType, loanAmount, purpose, income } = req.body;

    if (!fullName || !email || !phone || !loanType || !loanAmount) {
        return res.status(400).json({ message: 'Please fill all required fields.' });
    }

    const refNumber = generateRef();

    const loanDeptEmail = process.env.LOAN_DEPT_EMAIL || process.env.EMAIL_USER || 'loans@kisanbank.com';

    if (process.env.EMAIL_USER && process.env.EMAIL_PASS &&
        process.env.EMAIL_USER !== 'your_gmail@gmail.com') {
        try {
            const transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
            });
            await transporter.sendMail({
                from: `"Kisan Bank Loans" <${process.env.EMAIL_USER}>`,
                to: loanDeptEmail,
                subject: `[${refNumber}] New Loan Application - ${loanType} from ${fullName}`,
                html: `
                    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
                        <div style="background:#1e3a8a;padding:24px;text-align:center;border-radius:12px 12px 0 0;">
                            <h1 style="color:white;margin:0;">🏦 Kisan Bank</h1>
                            <p style="color:#93c5fd;margin:8px 0 0;">New Loan Application</p>
                        </div>
                        <div style="background:white;padding:32px;border:1px solid #e5e7eb;">
                            <p style="background:#f0fdf4;border:1px solid #86efac;padding:12px;border-radius:8px;color:#166534;font-weight:bold;">
                                Reference: ${refNumber}
                            </p>
                            <table style="width:100%;border-collapse:collapse;">
                                <tr style="border-bottom:1px solid #e5e7eb;"><td style="padding:10px 0;color:#6b7280;width:140px;">Loan Type</td><td style="padding:10px 0;font-weight:bold;color:#1e3a8a;">${loanType}</td></tr>
                                <tr style="border-bottom:1px solid #e5e7eb;"><td style="padding:10px 0;color:#6b7280;">Full Name</td><td style="padding:10px 0;font-weight:bold;">${fullName}</td></tr>
                                <tr style="border-bottom:1px solid #e5e7eb;"><td style="padding:10px 0;color:#6b7280;">Email</td><td style="padding:10px 0;">${email}</td></tr>
                                <tr style="border-bottom:1px solid #e5e7eb;"><td style="padding:10px 0;color:#6b7280;">Phone</td><td style="padding:10px 0;">${phone}</td></tr>
                                <tr style="border-bottom:1px solid #e5e7eb;"><td style="padding:10px 0;color:#6b7280;">Address</td><td style="padding:10px 0;">${address || 'Not provided'}</td></tr>
                                <tr style="border-bottom:1px solid #e5e7eb;"><td style="padding:10px 0;color:#6b7280;">Loan Amount</td><td style="padding:10px 0;font-weight:bold;color:#10b981;">₹${Number(loanAmount).toLocaleString('en-IN')}</td></tr>
                                <tr style="border-bottom:1px solid #e5e7eb;"><td style="padding:10px 0;color:#6b7280;">Annual Income</td><td style="padding:10px 0;">₹${income ? Number(income).toLocaleString('en-IN') : 'Not provided'}</td></tr>
                                <tr><td style="padding:10px 0;color:#6b7280;">Purpose</td><td style="padding:10px 0;">${purpose || 'Not specified'}</td></tr>
                            </table>
                        </div>
                        <div style="padding:16px;text-align:center;color:#9ca3af;font-size:12px;">
                            Submitted on ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST
                        </div>
                    </div>
                `,
            });
        } catch (emailErr) {
            console.error('Email sending failed (non-blocking):', emailErr.message);
        }
    }

    // Always return success with reference number
    res.status(200).json({
        message: 'Loan application submitted successfully!',
        refNumber,
    });
});

module.exports = router;
