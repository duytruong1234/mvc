import mongoose from "mongoose";

const contactMessageSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Tên là bắt buộc'],
        trim: true,
        maxlength: [100, 'Tên không được vượt quá 100 ký tự']
    },

    email: {
        type: String,
        required: [true, 'Email là bắt buộc'],
        lowercase: true,
        trim: true,
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            'Vui lòng nhập email hợp lệ'
        ]
    },

    phone: {
        type: String,
        trim: true,
        match: [
            /^[\+]?[0-9\-\(\)\s]+$/,
            'Số điện thoại không hợp lệ'
        ]
    },

    subject: {
        type: String,
        required: [true, 'Chủ đề là bắt buộc'],
        enum: {
            values: ['general', 'support', 'sales', 'partnership', 'other'],
            message: 'Chủ đề không hợp lệ'
        }
    },

    message: {
        type: String,
        required: [true, 'Nội dung tin nhắn là bắt buộc'],
        trim: true,
        maxlength: [1000, 'Tin nhắn không được vượt quá 1000 ký tự']
    },

    // Trạng thái xử lý
    status: {
        type: String,
        enum: ['pending', 'in_progress', 'resolved', 'closed'],
        default: 'pending'
    },

    // Ưu tiên
    priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'urgent'],
        default: 'medium'
    },

    // Phản hồi từ admin
    adminResponse: {
        type: String,
        trim: true
    },

    // Người xử lý
    assignedTo: {
        type: String,
        trim: true
    },

    // Thời gian
    createdAt: {
        type: Date,
        default: Date.now
    },

    updatedAt: {
        type: Date,
        default: Date.now
    },

    respondedAt: {
        type: Date
    },

    // IP và User Agent
    ipAddress: {
        type: String
    },

    userAgent: {
        type: String
    }
});

// Indexes
contactMessageSchema.index({ email: 1 });
contactMessageSchema.index({ status: 1 });
contactMessageSchema.index({ subject: 1 });
contactMessageSchema.index({ createdAt: -1 });
contactMessageSchema.index({ priority: -1 });

// Pre-save middleware
contactMessageSchema.pre('save', function(next) {
    this.updatedAt = new Date();
    next();
});

// Methods
contactMessageSchema.methods.markAsResponded = function(adminResponse, assignedTo) {
    this.status = 'resolved';
    this.adminResponse = adminResponse;
    this.assignedTo = assignedTo;
    this.respondedAt = new Date();
    return this.save();
};

contactMessageSchema.methods.updateStatus = function(newStatus, assignedTo) {
    this.status = newStatus;
    this.assignedTo = assignedTo;
    this.updatedAt = new Date();
    return this.save();
};

// Statics
contactMessageSchema.statics.getStats = function() {
    return this.aggregate([
        {
            $group: {
                _id: null,
                total: { $sum: 1 },
                pending: {
                    $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
                },
                inProgress: {
                    $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] }
                },
                resolved: {
                    $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] }
                },
                closed: {
                    $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] }
                }
            }
        }
    ]);
};

contactMessageSchema.statics.getBySubject = function(subject) {
    return this.find({ subject }).sort({ createdAt: -1 });
};

const contactMessageModel = mongoose.model.contactMessage || mongoose.model("contactMessage", contactMessageSchema);

export default contactMessageModel;