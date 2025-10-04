import contactMessageModel from "../models/contactMessageModel.js";

// ========== CONTACT MESSAGE MANAGEMENT ==========

// 1. Submit contact message
const submitMessage = async (req, res) => {
    try {
        const { name, email, phone, subject, message } = req.body;

        // Validation
        if (!name || !email || !subject || !message) {
            return res.json({
                success: false,
                message: "Vui lòng điền đầy đủ thông tin bắt buộc"
            });
        }

        // Email format validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.json({
                success: false,
                message: "Định dạng email không hợp lệ"
            });
        }

        // Subject validation
        const validSubjects = ['general', 'support', 'sales', 'partnership', 'other'];
        if (!validSubjects.includes(subject)) {
            return res.json({
                success: false,
                message: "Chủ đề không hợp lệ"
            });
        }

        // Get client info
        const ipAddress = req.ip || req.connection.remoteAddress;
        const userAgent = req.get('User-Agent');

        // Determine priority based on subject
        let priority = 'medium';
        if (subject === 'support') priority = 'high';
        if (subject === 'partnership') priority = 'high';

        // Create new contact message
        const newMessage = new contactMessageModel({
            name: name.trim(),
            email: email.toLowerCase().trim(),
            phone: phone ? phone.trim() : undefined,
            subject,
            message: message.trim(),
            priority,
            ipAddress,
            userAgent
        });

        await newMessage.save();

        res.json({
            success: true,
            message: "Cảm ơn bạn đã liên hệ! Chúng tôi sẽ phản hồi trong vòng 24 giờ.",
            messageId: newMessage._id
        });

    } catch (error) {
        console.log('Submit contact message error:', error);

        if (error.code === 11000) {
            return res.json({
                success: false,
                message: "Đã có lỗi xảy ra. Vui lòng thử lại sau."
            });
        }

        res.json({
            success: false,
            message: "Có lỗi xảy ra. Vui lòng thử lại sau."
        });
    }
};

// 2. Get all contact messages (Admin)
const getAllMessages = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const status = req.query.status;
        const subject = req.query.subject;
        const priority = req.query.priority;

        let filter = {};

        if (status && status !== 'all') {
            filter.status = status;
        }

        if (subject && subject !== 'all') {
            filter.subject = subject;
        }

        if (priority && priority !== 'all') {
            filter.priority = priority;
        }

        const skip = (page - 1) * limit;

        const messages = await contactMessageModel
            .find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .select('-__v');

        const total = await contactMessageModel.countDocuments(filter);
        const totalPages = Math.ceil(total / limit);

        res.json({
            success: true,
            messages,
            pagination: {
                currentPage: page,
                totalPages,
                totalMessages: total,
                hasNext: page < totalPages,
                hasPrev: page > 1
            }
        });

    } catch (error) {
        console.log('Get all messages error:', error);
        res.json({
            success: false,
            message: "Có lỗi xảy ra khi tải danh sách tin nhắn"
        });
    }
};

// 3. Get message by ID (Admin)
const getMessageById = async (req, res) => {
    try {
        const { id } = req.body;

        if (!id) {
            return res.json({
                success: false,
                message: "ID tin nhắn là bắt buộc"
            });
        }

        const message = await contactMessageModel.findById(id);

        if (!message) {
            return res.json({
                success: false,
                message: "Không tìm thấy tin nhắn"
            });
        }

        res.json({
            success: true,
            message
        });

    } catch (error) {
        console.log('Get message by ID error:', error);
        res.json({
            success: false,
            message: "Có lỗi xảy ra khi tải tin nhắn"
        });
    }
};

// 4. Update message status (Admin)
const updateMessageStatus = async (req, res) => {
    try {
        const { id, status, assignedTo, adminResponse } = req.body;

        if (!id || !status) {
            return res.json({
                success: false,
                message: "ID và trạng thái là bắt buộc"
            });
        }

        const validStatuses = ['pending', 'in_progress', 'resolved', 'closed'];
        if (!validStatuses.includes(status)) {
            return res.json({
                success: false,
                message: "Trạng thái không hợp lệ"
            });
        }

        const message = await contactMessageModel.findById(id);

        if (!message) {
            return res.json({
                success: false,
                message: "Không tìm thấy tin nhắn"
            });
        }

        // Update message
        message.status = status;
        if (assignedTo) message.assignedTo = assignedTo;
        if (adminResponse) {
            message.adminResponse = adminResponse;
            message.respondedAt = new Date();
        }
        message.updatedAt = new Date();

        await message.save();

        res.json({
            success: true,
            message: "Cập nhật trạng thái thành công",
            updatedMessage: message
        });

    } catch (error) {
        console.log('Update message status error:', error);
        res.json({
            success: false,
            message: "Có lỗi xảy ra khi cập nhật trạng thái"
        });
    }
};

// 5. Delete message (Admin)
const deleteMessage = async (req, res) => {
    try {
        const { id } = req.body;

        if (!id) {
            return res.json({
                success: false,
                message: "ID tin nhắn là bắt buộc"
            });
        }

        const message = await contactMessageModel.findByIdAndDelete(id);

        if (!message) {
            return res.json({
                success: false,
                message: "Không tìm thấy tin nhắn để xóa"
            });
        }

        res.json({
            success: true,
            message: "Xóa tin nhắn thành công"
        });

    } catch (error) {
        console.log('Delete message error:', error);
        res.json({
            success: false,
            message: "Có lỗi xảy ra khi xóa tin nhắn"
        });
    }
};

// 6. Get stats (Admin)
const getStats = async (req, res) => {
    try {
        const stats = await contactMessageModel.getStats();

        if (!stats || stats.length === 0) {
            return res.json({
                success: true,
                stats: {
                    total: 0,
                    pending: 0,
                    inProgress: 0,
                    resolved: 0,
                    closed: 0
                }
            });
        }

        res.json({
            success: true,
            stats: stats[0]
        });

    } catch (error) {
        console.log('Get stats error:', error);
        res.json({
            success: false,
            message: "Có lỗi xảy ra khi tải thống kê"
        });
    }
};

// 7. Bulk update status (Admin)
const bulkUpdateStatus = async (req, res) => {
    try {
        const { ids, status, assignedTo } = req.body;

        if (!ids || !Array.isArray(ids) || ids.length === 0 || !status) {
            return res.json({
                success: false,
                message: "Danh sách ID và trạng thái là bắt buộc"
            });
        }

        const validStatuses = ['pending', 'in_progress', 'resolved', 'closed'];
        if (!validStatuses.includes(status)) {
            return res.json({
                success: false,
                message: "Trạng thái không hợp lệ"
            });
        }

        const result = await contactMessageModel.updateMany(
            { _id: { $in: ids } },
            {
                $set: {
                    status,
                    ...(assignedTo && { assignedTo }),
                    updatedAt: new Date()
                }
            }
        );

        res.json({
            success: true,
            message: `Cập nhật ${result.modifiedCount} tin nhắn thành công`,
            modifiedCount: result.modifiedCount
        });

    } catch (error) {
        console.log('Bulk update status error:', error);
        res.json({
            success: false,
            message: "Có lỗi xảy ra khi cập nhật hàng loạt"
        });
    }
};

export {
    submitMessage,
    getAllMessages,
    getMessageById,
    updateMessageStatus,
    deleteMessage,
    getStats,
    bulkUpdateStatus
};