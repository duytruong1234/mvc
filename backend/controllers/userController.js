import userModel from "../models/userModel.js";
import shipperModel from "../models/shipperModel.js";
import resetTokenModel from "../models/resetTokenModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import validator from "validator";
import { OAuth2Client } from 'google-auth-library';
import { sendResetPasswordEmail } from "../config/emailService.js";
import crypto from "crypto";
import fs from 'fs';
import path from 'path';

const createToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1d" });
}

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Route for user login
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await userModel.findOne({ email });

        if (!user) {
            return res.json({ success: false, message: "User doesn't exist" })
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (isMatch) {
            const token = createToken(user._id)
            res.json({ success: true, token })
        } else {
            res.json({ success: false, message: "Invalid credentials" })
        }

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// Route for user register
const registerUser = async (req, res) => {
    const { name, email, password } = req.body;

    // checking user already exists or not
    const exists = await userModel.findOne({email});
    if (exists) {
        return res.json({success:false, message:"User already exists"})
    }

    // validating email format & strong password
    if (!validator.isEmail(email)) {
        return res.json({success:false, message:"Please enter a valid email"})
    }
    if (password.length < 8) {
        return res.json({success:false, message:"Please enter a strong password"})
    }

    try {
        // hashing user password
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)

        const newUser = new userModel({
            name,
            email,
            password: hashedPassword
        })

        const user = await newUser.save()

        const token = createToken(user._id)

        res.json({success:true, token})
        
    } catch (error) {
        console.log(error)
        res.json({success:false, message:error.message})
    }
}

// Route for admin login
const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
            const token = jwt.sign({ admin: true }, process.env.JWT_SECRET);
            res.json({ success: true, token });
        } else {
            res.json({ success: false, message: "Invalid credentials" });
        }
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

const googleAuth = async (req, res) => {
    try {
        const { token } = req.body;
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        const { email, name } = payload;

        let user = await userModel.findOne({ email });
        if (!user) {
            user = await userModel.create({ name, email, password: '', cartData: {} });
        }
        const jwtToken = createToken(user._id);
        res.json({ token: jwtToken, user });
    } catch (err) {
        console.error('Google Auth Error:', err);
        res.status(401).json({ message: 'Google authentication failed', error: err.message, stack: err.stack });
    }
};

// Route for getting user profile
const getUserProfile = async (req, res) => {
    try {
        const { userId } = req.body;
        
        if (!userId) {
            return res.json({ success: false, message: "User ID not found in request" });
        }
        
        const user = await userModel.findById(userId).select('-password');
        
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        res.json({ success: true, user });
    } catch (error) {
        console.log('getUserProfile error:', error);
        res.json({ success: false, message: error.message });
    }
};

// Route for updating user profile
const updateUserProfile = async (req, res) => {
    try {
        console.log('=== UPDATE PROFILE DEBUG ===');
        console.log('req.method:', req.method);
        console.log('req.headers:', req.headers);
        console.log('req.body (raw):', req.body);
        console.log('req.user:', req.user);
        console.log('req.file:', req.file);
        
        // Lấy userId từ middleware auth hoặc req.user hoặc custom middleware
        let userId = req.body.userId || req.user?.id || req.userIdFromToken;
        
        console.log('UserId sources:');
        console.log('- req.body.userId:', req.body.userId);
        console.log('- req.user?.id:', req.user?.id);
        console.log('- req.userIdFromToken:', req.userIdFromToken);
        console.log('- Final userId:', userId);
        
        if (!userId) {
            console.log('❌ ERROR: User ID not found in request');
            console.log('req.body keys:', Object.keys(req.body || {}));
            console.log('req.user:', req.user);
            return res.json({ success: false, message: "User ID not found in request" });
        }
        
        console.log('✅ Processing update for userId:', userId);
        
        // Lấy dữ liệu từ body
        const { name, email, phone, address } = req.body;
        
        console.log('Data to update:', { name, email, phone, address });
        
        // Tìm user hiện tại
        const currentUser = await userModel.findById(userId);
        if (!currentUser) {
            return res.json({ success: false, message: "User not found" });
        }

        // Validate email nếu có thay đổi
        if (email && email !== currentUser.email) {
            if (!validator.isEmail(email)) {
                return res.json({ success: false, message: "Please enter a valid email" });
            }
            
            // Kiểm tra email đã tồn tại chưa
            const existingUser = await userModel.findOne({ email, _id: { $ne: userId } });
            if (existingUser) {
                return res.json({ success: false, message: "Email already exists" });
            }
        }

        // Validate phone nếu có
        if (phone && phone.trim() !== '') {
            const phoneRegex = /^[0-9]{10,11}$/;
            if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
                return res.json({ success: false, message: "Please enter a valid phone number" });
            }
        }

        // Chuẩn bị dữ liệu cập nhật
        const updateData = {};
        if (name) updateData.name = name.trim();
        if (email) updateData.email = email.trim();
        if (phone !== undefined) updateData.phone = phone.trim();
        if (address !== undefined) updateData.address = address.trim();

        // Xử lý avatar nếu có file upload
        if (req.file) {
            // Xóa avatar cũ nếu có
            if (currentUser.avatar) {
                const oldAvatarPath = path.join(process.cwd(), 'uploads', currentUser.avatar);
                if (fs.existsSync(oldAvatarPath)) {
                    fs.unlinkSync(oldAvatarPath);
                }
            }
            updateData.avatar = req.file.filename;
        }

        // Cập nhật user
        const updatedUser = await userModel.findByIdAndUpdate(
            userId, 
            updateData, 
            { new: true, runValidators: true }
        ).select('-password');

        res.json({ 
            success: true, 
            message: "Profile updated successfully",
            user: updatedUser 
        });

    } catch (error) {
        console.log('updateUserProfile error:', error);
        res.json({ success: false, message: error.message });
    }
};

// Route for updating user password
const updateUserPassword = async (req, res) => {
    try {
        const { userId } = req.body;
        const { currentPassword, newPassword } = req.body;

        if (!userId) {
            return res.json({ success: false, message: "User ID not found in request" });
        }

        // Tìm user
        const user = await userModel.findById(userId);
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        // Kiểm tra mật khẩu hiện tại (chỉ khi user có password - không phải Google auth)
        if (user.password) {
            const isMatch = await bcrypt.compare(currentPassword, user.password);
            if (!isMatch) {
                return res.json({ success: false, message: "Current password is incorrect" });
            }
        }

        // Validate mật khẩu mới
        if (newPassword.length < 8) {
            return res.json({ success: false, message: "New password must be at least 8 characters" });
        }

        // Hash mật khẩu mới
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        // Cập nhật mật khẩu
        await userModel.findByIdAndUpdate(userId, { password: hashedPassword });

        res.json({ success: true, message: "Password updated successfully" });

    } catch (error) {
        console.log('updateUserPassword error:', error);
        res.json({ success: false, message: error.message });
    }
};

// Route for forgot password
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        // Validate email
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Please enter a valid email" });
        }

        // Check if user exists
        const user = await userModel.findOne({ email });
        if (!user) {
            return res.json({ success: false, message: "User with this email doesn't exist" });
        }

        // Delete any existing reset tokens for this user
        await resetTokenModel.deleteMany({ userId: user._id });

        // Generate 6-digit verification code
        const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
        
        // Generate reset token
        const resetToken = crypto.randomBytes(32).toString('hex');

        // Save reset token to database
        const resetTokenDoc = new resetTokenModel({
            userId: user._id,
            email: email,
            token: resetToken,
            code: resetCode
        });
        await resetTokenDoc.save();

        // Create reset link
        const resetLink = `${process.env.FRONTEND_URL}/auth/reset-password?token=${resetToken}`;

        // Send email
        await sendResetPasswordEmail(email, resetCode, resetLink);

        res.json({ 
            success: true, 
            message: "Password reset code has been sent to your email",
            resetToken: resetToken // For frontend to use in reset password form
        });

    } catch (error) {
        console.log('forgotPassword error:', error);
        
        // Provide specific error messages based on the error type
        let errorMessage = "Failed to send reset email. Please try again.";
        
        if (error.message.includes('Gmail credentials not configured')) {
            errorMessage = "Email service is not configured. Please contact administrator.";
        } else if (error.message.includes('placeholder values')) {
            errorMessage = "Email service is not properly set up. Please contact administrator.";
        } else if (error.message.includes('authentication failed')) {
            errorMessage = "Email service authentication failed. Please contact administrator.";
        } else if (error.message.includes('Network error')) {
            errorMessage = "Network error. Please check your internet connection and try again.";
        } else if (error.message.includes('Invalid Gmail credentials')) {
            errorMessage = "Email service configuration error. Please contact administrator.";
        }
        
        res.json({ success: false, message: errorMessage });
    }
};

// Route for reset password with code
const resetPassword = async (req, res) => {
    try {
        const { token, code, newPassword } = req.body;

        // Validate inputs
        if (!token || !code || !newPassword) {
            return res.json({ success: false, message: "Missing required fields" });
        }

        if (newPassword.length < 8) {
            return res.json({ success: false, message: "Password must be at least 8 characters" });
        }

        // Find reset token
        const resetTokenDoc = await resetTokenModel.findOne({ 
            token: token,
            code: code 
        });

        if (!resetTokenDoc) {
            return res.json({ success: false, message: "Invalid or expired reset code" });
        }

        // Find user
        const user = await userModel.findById(resetTokenDoc.userId);
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        // Hash new password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        // Update user password
        await userModel.findByIdAndUpdate(user._id, { password: hashedPassword });

        // Delete the reset token
        await resetTokenModel.findByIdAndDelete(resetTokenDoc._id);

        res.json({ success: true, message: "Password reset successfully" });

    } catch (error) {
        console.log('resetPassword error:', error);
        res.json({ success: false, message: "Failed to reset password. Please try again." });
    }
};

// Route for verify reset code (optional - for checking code validity)
const verifyResetCode = async (req, res) => {
    try {
        const { token, code } = req.body;

        if (!token || !code) {
            return res.json({ success: false, message: "Missing token or code" });
        }

        const resetTokenDoc = await resetTokenModel.findOne({ 
            token: token,
            code: code 
        });

        if (!resetTokenDoc) {
            return res.json({ success: false, message: "Invalid or expired reset code" });
        }

        res.json({ success: true, message: "Code verified successfully" });

    } catch (error) {
        console.log('verifyResetCode error:', error);
        res.json({ success: false, message: "Failed to verify code" });
    }
};

// Route for getting total number of registered users
const getTotalUsers = async (req, res) => {
    try {
        const totalUsers = await userModel.countDocuments();
        res.json({ success: true, totalUsers });
    } catch (error) {
        console.log('getTotalUsers error:', error);
        res.json({ success: false, message: "Failed to get total users" });
    }
};

// Admin: Get all accounts (users + shippers + admin) with pagination and filtering
const getAllAccounts = async (req, res) => {
    try {
        const { page = 1, search = '' } = req.query;

        console.log('=== getAllAccounts called ===');
        console.log('Query parameters received:', req.query);
        console.log('Parsed - page:', page, 'search:', search);

        const skip = (page - 1) * 10;
        let allAccounts = [];

        // Get users
        const userFilter = {};
        if (search) {
            userFilter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } }
            ];
        }

        console.log('User filter applied:', userFilter);

        const users = await userModel
            .find(userFilter)
            .select('-password')
            .sort({ createdAt: -1 });

        // Get shippers
        const shipperFilter = {};
        if (search) {
            shipperFilter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } }
            ];
        }

        // Get all users and shippers
        console.log('Getting all accounts - shipperFilter:', shipperFilter);
        const shippers = await shipperModel
            .find(shipperFilter)
            .select('-password')
            .sort({ createdAt: -1 });

        const userAccounts = users.map(user => ({
            ...user.toObject(),
            accountType: 'user'
        }));

        const shipperAccounts = shippers.map(shipper => ({
            ...shipper.toObject(),
            role: 'shipper',
            accountType: 'shipper'
        }));

        allAccounts = [...userAccounts, ...shipperAccounts];

        // Add admin account if it matches the filter
        if (process.env.ADMIN_EMAIL) {
            const adminEmail = process.env.ADMIN_EMAIL;
            const adminMatchesSearch = !search || 
                adminEmail.toLowerCase().includes(search.toLowerCase()) ||
                'admin'.toLowerCase().includes(search.toLowerCase()) ||
                'administrator'.toLowerCase().includes(search.toLowerCase());

            if (adminMatchesSearch) {
                const adminAccount = {
                    _id: 'admin-system',
                    name: 'System Administrator',
                    email: adminEmail,
                    phone: '',
                    address: '',
                    role: 'admin',
                    status: 'active',
                    accountType: 'admin',
                    createdAt: new Date('2024-01-01'), // Default creation date for admin
                    updatedAt: new Date()
                };
                allAccounts.push(adminAccount);
            }
        }

        // Sort by createdAt
        allAccounts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        // Apply pagination
        const totalAccounts = allAccounts.length;
        const paginatedAccounts = allAccounts.slice(skip, skip + 10);
        const totalPages = Math.ceil(totalAccounts / 10);

        console.log('Final results - totalAccounts:', totalAccounts, 'paginatedAccounts:', paginatedAccounts.length);

        res.json({
            success: true,
            accounts: paginatedAccounts,
            pagination: {
                currentPage: parseInt(page),
                totalPages,
                totalAccounts,
                hasNext: page < totalPages,
                hasPrev: page > 1
            }
        });
    } catch (error) {
        console.log('getAllAccounts error:', error);
        res.json({ success: false, message: "Failed to get accounts" });
    }
};

// Admin: Get user by ID
const getUserById = async (req, res) => {
    try {
        const { userId } = req.params;
        
        const user = await userModel.findById(userId).select('-password');
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        res.json({ success: true, user });
    } catch (error) {
        console.log('getUserById error:', error);
        res.json({ success: false, message: "Failed to get user" });
    }
};

// Admin: Update user information
const updateUserByAdmin = async (req, res) => {
    try {
        const { userId } = req.params;
        const { name, email, phone, address, role, status } = req.body;

        // Check if user exists
        const user = await userModel.findById(userId);
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        // Check if email is already taken by another user
        if (email && email !== user.email) {
            const emailExists = await userModel.findOne({ email, _id: { $ne: userId } });
            if (emailExists) {
                return res.json({ success: false, message: "Email already exists" });
            }
        }

        // Update user
        const updateData = {};
        if (name) updateData.name = name;
        if (email && validator.isEmail(email)) updateData.email = email;
        if (phone) updateData.phone = phone;
        if (address) updateData.address = address;
        if (role && ['customer', 'admin', 'shipper'].includes(role)) updateData.role = role;
        if (status && ['active', 'inactive', 'blocked'].includes(status)) updateData.status = status;

        const updatedUser = await userModel.findByIdAndUpdate(
            userId,
            updateData,
            { new: true, runValidators: true }
        ).select('-password');

        res.json({
            success: true,
            message: "User updated successfully",
            user: updatedUser
        });
    } catch (error) {
        console.log('updateUserByAdmin error:', error);
        res.json({ success: false, message: "Failed to update user" });
    }
};

// Admin: Delete user
const deleteUser = async (req, res) => {
    try {
        const { userId } = req.params;

        const user = await userModel.findById(userId);
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        // Prevent deleting admin users
        if (user.role === 'admin') {
            return res.json({ success: false, message: "Cannot delete admin user" });
        }

        await userModel.findByIdAndDelete(userId);

        res.json({ success: true, message: "User deleted successfully" });
    } catch (error) {
        console.log('deleteUser error:', error);
        res.json({ success: false, message: "Failed to delete user" });
    }
};

// Admin: Toggle user status
const toggleUserStatus = async (req, res) => {
    try {
        const { userId } = req.params;
        const { status } = req.body;

        if (!['active', 'inactive', 'blocked'].includes(status)) {
            return res.json({ success: false, message: "Invalid status" });
        }

        const user = await userModel.findById(userId);
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        // Prevent blocking admin users
        if (user.role === 'admin' && status === 'blocked') {
            return res.json({ success: false, message: "Cannot block admin user" });
        }

        const updatedUser = await userModel.findByIdAndUpdate(
            userId,
            { status },
            { new: true }
        ).select('-password');

        res.json({
            success: true,
            message: `User ${status} successfully`,
            user: updatedUser
        });
    } catch (error) {
        console.log('toggleUserStatus error:', error);
        res.json({ success: false, message: "Failed to update user status" });
    }
};

// Admin: Delete account (user or shipper)
const deleteAccount = async (req, res) => {
    try {
        const { accountId } = req.params;

        // Check if it's a system admin account
        if (accountId === 'admin-system') {
            return res.json({ success: false, message: "Cannot delete system admin account" });
        }

        // Try to find and delete user first
        let account = await userModel.findById(accountId);
        if (account) {
            // Prevent deleting admin users
            if (account.role === 'admin') {
                return res.json({ success: false, message: "Cannot delete admin user" });
            }
            await userModel.findByIdAndDelete(accountId);
            return res.json({ success: true, message: "User deleted successfully" });
        }

        // If not found in users, try shippers
        account = await shipperModel.findById(accountId);
        if (account) {
            await shipperModel.findByIdAndDelete(accountId);
            return res.json({ success: true, message: "Shipper deleted successfully" });
        }

        return res.json({ success: false, message: "Account not found" });
    } catch (error) {
        console.log('deleteAccount error:', error);
        res.json({ success: false, message: "Failed to delete account" });
    }
};

// Admin: Toggle account status (user or shipper)
const toggleAccountStatus = async (req, res) => {
    try {
        const { accountId } = req.params;
        const { status } = req.body;

        if (!['active', 'inactive', 'blocked', 'rảnh', 'đang giao'].includes(status)) {
            return res.json({ success: false, message: "Invalid status" });
        }

        // Check if it's a system admin account
        if (accountId === 'admin-system') {
            return res.json({ success: false, message: "Cannot modify system admin account" });
        }

        // Try to find and update user first
        let account = await userModel.findById(accountId);
        if (account) {
            // Prevent blocking admin users
            if (account.role === 'admin' && status === 'blocked') {
                return res.json({ success: false, message: "Cannot block admin user" });
            }

            const updatedAccount = await userModel.findByIdAndUpdate(
                accountId,
                { status },
                { new: true }
            ).select('-password');

            return res.json({
                success: true,
                message: `User ${status} successfully`,
                account: updatedAccount
            });
        }

        // If not found in users, try shippers
        account = await shipperModel.findById(accountId);
        if (account) {
            const updatedAccount = await shipperModel.findByIdAndUpdate(
                accountId,
                { status },
                { new: true }
            ).select('-password');

            return res.json({
                success: true,
                message: `Shipper ${status} successfully`,
                account: updatedAccount
            });
        }

        return res.json({ success: false, message: "Account not found" });
    } catch (error) {
        console.log('toggleAccountStatus error:', error);
        res.json({ success: false, message: "Failed to update account status" });
    }
};

// Admin: Update account (user or shipper)
const updateAccountByAdmin = async (req, res) => {
    try {
        const { accountId } = req.params;
        const { name, email, phone, address, role, status } = req.body;

        // Check if it's a system admin account
        if (accountId === 'admin-system') {
            return res.json({ success: false, message: "Cannot modify system admin account" });
        }

        // Try to find and update user first
        let account = await userModel.findById(accountId);
        if (account) {
            // Check if email is already taken by another user
            if (email && email !== account.email) {
                const emailExists = await userModel.findOne({ email, _id: { $ne: accountId } });
                if (emailExists) {
                    return res.json({ success: false, message: "Email already exists" });
                }
            }

            // Update user
            const updateData = {};
            if (name) updateData.name = name;
            if (email && validator.isEmail(email)) updateData.email = email;
            if (phone !== undefined) updateData.phone = phone;
            if (address !== undefined) updateData.address = address;
            if (role && ['customer', 'admin', 'shipper'].includes(role)) updateData.role = role;
            if (status && ['active', 'inactive', 'blocked'].includes(status)) updateData.status = status;

            const updatedAccount = await userModel.findByIdAndUpdate(
                accountId,
                updateData,
                { new: true, runValidators: true }
            ).select('-password');

            return res.json({
                success: true,
                message: "User updated successfully",
                account: updatedAccount
            });
        }

        // If not found in users, try shippers
        account = await shipperModel.findById(accountId);
        if (account) {
            // Check if email is already taken by another shipper
            if (email && email !== account.email) {
                const emailExists = await shipperModel.findOne({ email, _id: { $ne: accountId } });
                if (emailExists) {
                    return res.json({ success: false, message: "Email already exists" });
                }
            }

            // Update shipper
            const updateData = {};
            if (name) updateData.name = name;
            if (email && validator.isEmail(email)) updateData.email = email;
            if (phone !== undefined) updateData.phone = phone;
            if (address !== undefined) updateData.address = address;
            if (status && ['rảnh', 'đang giao', 'blocked'].includes(status)) updateData.status = status;

            const updatedAccount = await shipperModel.findByIdAndUpdate(
                accountId,
                updateData,
                { new: true, runValidators: true }
            ).select('-password');

            return res.json({
                success: true,
                message: "Shipper updated successfully",
                account: updatedAccount
            });
        }

        return res.json({ success: false, message: "Account not found" });
    } catch (error) {
        console.log('updateAccountByAdmin error:', error);
        res.json({ success: false, message: "Failed to update account" });
    }
};

// Admin: Create new account (user or shipper)
const createAccountByAdmin = async (req, res) => {
    try {
        const { name, email, password, phone, address, role } = req.body;

        // Validate required fields
        if (!name || !email || !password) {
            return res.json({ success: false, message: "Name, email and password are required" });
        }

        // Validate email
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Please enter a valid email" });
        }

        // Validate password
        if (password.length < 8) {
            return res.json({ success: false, message: "Password must be at least 8 characters" });
        }

        // Check if account already exists in users or shippers
        const existingUser = await userModel.findOne({ email });
        const existingShipper = await shipperModel.findOne({ email });

        if (existingUser || existingShipper) {
            return res.json({ success: false, message: "Account with this email already exists" });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        let newAccount;

        if (role === 'shipper') {
            // Create shipper account
            newAccount = new shipperModel({
                name,
                email,
                password: hashedPassword,
                phone: phone || '',
                address: address || '',
                status: 'rảnh'
            });
        } else {
            // Create user account
            newAccount = new userModel({
                name,
                email,
                password: hashedPassword,
                phone: phone || '',
                address: address || '',
                role: role || 'customer',
                status: 'active'
            });
        }

        const savedAccount = await newAccount.save();

        res.json({
            success: true,
            message: `${role === 'shipper' ? 'Shipper' : 'User'} account created successfully`,
            account: {
                _id: savedAccount._id,
                name: savedAccount.name,
                email: savedAccount.email,
                phone: savedAccount.phone,
                address: savedAccount.address,
                role: role === 'shipper' ? 'shipper' : savedAccount.role,
                status: role === 'shipper' ? 'rảnh' : savedAccount.status,
                createdAt: savedAccount.createdAt
            }
        });
    } catch (error) {
        console.log('createAccountByAdmin error:', error);
        res.json({ success: false, message: "Failed to create account" });
    }
};


export { 
    loginUser, 
    registerUser, 
    adminLogin, 
    googleAuth, 
    getUserProfile, 
    updateUserProfile, 
    updateUserPassword, 
    forgotPassword, 
    resetPassword, 
    verifyResetCode, 
    getTotalUsers,
    getAllAccounts,
    getUserById,
    updateUserByAdmin,
    deleteUser,
    toggleUserStatus,
    createAccountByAdmin,
    deleteAccount,
    toggleAccountStatus,
    updateAccountByAdmin
}
