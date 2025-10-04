import express from 'express';
import { sendResetPasswordEmail } from '../config/emailService.js';

const router = express.Router();

/**
 * @swagger
 * /api/test-email/test-email:
 *   get:
 *     summary: Test email service configuration
 *     description: Test if email service is properly configured by sending a test email to the configured Gmail address
 *     tags: [Testing]
 *     responses:
 *       200:
 *         description: Email service test completed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Email service is working correctly"
 *                 details:
 *                   type: string
 *                   example: "Test email sent to admin@example.com"
 *       400:
 *         description: Email service not configured
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Email service not configured"
 *                 details:
 *                   type: string
 *                   example: "GMAIL_USER and GMAIL_APP_PASSWORD not set in .env file"
 *       500:
 *         description: Email service error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Email service error"
 *                 details:
 *                   type: string
 *                   example: "Authentication failed: Invalid credentials"
 */
// Test email configuration endpoint
router.get('/test-email', async (req, res) => {
    try {
        // Check if environment variables are configured
        if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
            return res.json({
                success: false,
                message: 'Email service not configured',
                details: 'GMAIL_USER and GMAIL_APP_PASSWORD not set in .env file'
            });
        }

        if (process.env.GMAIL_USER === 'your-email@gmail.com' || process.env.GMAIL_APP_PASSWORD === 'your-app-password') {
            return res.json({
                success: false,
                message: 'Email service not configured',
                details: 'Gmail credentials are still placeholder values in .env file'
            });
        }

        // Try to send a test email to the configured Gmail address
        const testEmail = process.env.GMAIL_USER;
        const resetCode = '123456';
        const resetLink = `${process.env.FRONTEND_URL}/auth/reset-password?token=test-token`;
        
        await sendResetPasswordEmail(testEmail, resetCode, resetLink);
        
        res.json({
            success: true,
            message: 'Email service is working correctly',
            details: `Test email sent to ${testEmail}`
        });

    } catch (error) {
        res.json({
            success: false,
            message: 'Email service error',
            details: error.message
        });
    }
});

export default router;
