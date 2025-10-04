import nodemailer from 'nodemailer';

// Tạo transporter cho Gmail
const createTransporter = () => {
    // Kiểm tra các biến môi trường cần thiết
    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
        throw new Error('Gmail credentials not configured. Please set GMAIL_USER and GMAIL_APP_PASSWORD in .env file');
    }

    if (process.env.GMAIL_USER === 'your-email@gmail.com' || process.env.GMAIL_APP_PASSWORD === 'your-app-password') {
        throw new Error('Gmail credentials are still placeholder values. Please update them with real credentials in .env file');
    }

    return nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.GMAIL_USER,
            pass: process.env.GMAIL_APP_PASSWORD // Sử dụng App Password của Gmail
        },
        debug: true, // Enable debug logs
        logger: true // Enable logger
    });
};

// Gửi email reset password
export const sendResetPasswordEmail = async (email, resetCode, resetLink) => {
    try {
        const transporter = createTransporter();
        
        // Verify the connection configuration before sending
        await transporter.verify();
        console.log('SMTP connection verified successfully');
        
        const mailOptions = {
            from: {
                name: 'Forever Store',
                address: process.env.GMAIL_USER
            },
            to: email,
            subject: 'Reset Your Password - Forever Store',
            html: `
                <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif; background-color: #f9f9f9;">
                    <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                        <div style="text-align: center; margin-bottom: 30px;">
                            <h1 style="color: #333; font-size: 28px; margin: 0;">Forever Store</h1>
                            <p style="color: #666; margin: 10px 0;">Password Reset Request</p>
                        </div>
                        
                        <div style="margin-bottom: 30px;">
                            <h2 style="color: #333; font-size: 24px; margin-bottom: 15px;">Reset Your Password</h2>
                            <p style="color: #666; line-height: 1.6; margin-bottom: 20px;">
                                We received a request to reset your password. Use the verification code below to reset your password:
                            </p>
                            
                            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
                                <h3 style="color: #333; margin: 0 0 10px 0;">Verification Code:</h3>
                                <div style="font-size: 32px; font-weight: bold; color: #007bff; letter-spacing: 5px; font-family: monospace;">
                                    ${resetCode}
                                </div>
                            </div>
                            
                            <p style="color: #666; line-height: 1.6; margin-bottom: 20px;">
                                Or click the button below to reset your password directly:
                            </p>
                            
                            <div style="text-align: center; margin: 30px 0;">
                                <a href="${resetLink}" 
                                   style="background-color: #007bff; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
                                    Reset Password
                                </a>
                            </div>
                        </div>
                        
                        <div style="border-top: 1px solid #eee; padding-top: 20px; margin-top: 30px;">
                            <p style="color: #999; font-size: 14px; line-height: 1.6; margin: 0;">
                                <strong>Important:</strong> This verification code will expire in 1 hour for security reasons.
                                If you didn't request this password reset, please ignore this email.
                            </p>
                            <p style="color: #999; font-size: 14px; margin: 10px 0 0 0;">
                                Need help? Contact us at <a href="mailto:${process.env.GMAIL_USER}" style="color: #007bff;">${process.env.GMAIL_USER}</a>
                            </p>
                        </div>
                    </div>
                </div>
            `
        };

        console.log('Attempting to send email to:', email);
        const result = await transporter.sendMail(mailOptions);
        console.log('Reset password email sent successfully:', result.messageId);
        return { success: true, messageId: result.messageId };
    } catch (error) {
        console.error('Error sending reset password email:', error);
        
        // Provide more specific error messages
        if (error.code === 'EAUTH') {
            throw new Error('Gmail authentication failed. Please check your email and app password in .env file');
        } else if (error.code === 'ENOTFOUND') {
            throw new Error('Network error. Please check your internet connection');
        } else if (error.message.includes('Invalid login')) {
            throw new Error('Invalid Gmail credentials. Please check GMAIL_USER and GMAIL_APP_PASSWORD in .env file');
        } else {
            throw new Error(`Failed to send email: ${error.message}`);
        }
    }
};

export default { sendResetPasswordEmail };
