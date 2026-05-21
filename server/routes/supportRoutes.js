const express = require('express');
const nodemailer = require('nodemailer');
const router = express.Router();

// POST /api/support/contact
router.post('/contact', async (req, res) => {
    const { subject, message, email, name } = req.body;

    if (!subject || !message) {
        return res.status(400).json({ message: 'Subject and message are required.' });
    }

    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        const mailOptions = {
            from: `"Kisan Bank Support" <${process.env.EMAIL_USER}>`,
            to: 'msaabhiram@gmail.com',
            replyTo: email || process.env.EMAIL_USER,
            subject: `[Kisan Bank Support] ${subject}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: #1a56db; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
                        <h2 style="margin:0;">Kisan Bank - Customer Support Request</h2>
                    </div>
                    <div style="background: #f9fafb; padding: 24px; border: 1px solid #e5e7eb; border-radius: 0 0 8px 8px;">
                        <p><strong>From:</strong> ${name || 'Customer'}</p>
                        <p><strong>Email:</strong> ${email || 'Not provided'}</p>
                        <p><strong>Subject:</strong> ${subject}</p>
                        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 16px 0;" />
                        <p><strong>Message:</strong></p>
                        <p style="white-space: pre-wrap; background: white; padding: 16px; border-radius: 6px; border: 1px solid #e5e7eb;">${message}</p>
                    </div>
                    <p style="color: #9ca3af; font-size: 12px; text-align: center; margin-top: 16px;">Kisan Bank – Empowering Farmers</p>
                </div>
            `,
        };

        await transporter.sendMail(mailOptions);

        res.status(200).json({ message: 'Your issue has been submitted successfully. We will get back to you soon!' });
    } catch (error) {
        console.error('Support email error:', error);
        res.status(500).json({ message: 'Failed to send email. Please try again later.' });
    }
});

module.exports = router;
