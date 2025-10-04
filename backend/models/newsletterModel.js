import mongoose from "mongoose";

const newsletterSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, 'Email là bắt buộc'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            'Vui lòng nhập email hợp lệ'
        ]
    },
    
    // Trạng thái subscription
    isActive: {
        type: Boolean,
        default: true
    },
    
    // Ngày subscribe
    subscribedAt: {
        type: Date,
        default: Date.now
    },
    
    // Ngày unsubscribe (nếu có)
    unsubscribedAt: {
        type: Date
    },
    
    // Lý do unsubscribe
    unsubscribeReason: {
        type: String,
        enum: [
            'too_many_emails',
            'not_relevant',
            'privacy_concerns', 
            'technical_issues',
            'other'
        ]
    },
    
    // Preferences
    preferences: {
        // Loại email muốn nhận
        promotions: { type: Boolean, default: true },
        newProducts: { type: Boolean, default: true },
        orderUpdates: { type: Boolean, default: true },
        weeklyNews: { type: Boolean, default: false }
    },
    
    // Thông tin thêm
    source: {
        type: String,
        enum: ['website', 'checkout', 'popup', 'footer', 'manual'],
        default: 'website'
    },
    
    // IP address khi đăng ký
    ipAddress: {
        type: String
    },
    
    // User agent
    userAgent: {
        type: String
    },
    
    // Liên kết với user nếu có
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user'
    },
    
    // Số lần mở email
    emailsOpened: {
        type: Number,
        default: 0
    },
    
    // Số lần click link trong email
    emailsClicked: {
        type: Number,
        default: 0
    },
    
    // Lần cuối tương tác
    lastInteraction: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Indexes
newsletterSchema.index({ email: 1 });
newsletterSchema.index({ isActive: 1 });
newsletterSchema.index({ subscribedAt: -1 });

// Methods
newsletterSchema.methods.unsubscribe = function(reason = 'other') {
    this.isActive = false;
    this.unsubscribedAt = new Date();
    this.unsubscribeReason = reason;
    return this.save();
};

newsletterSchema.methods.resubscribe = function() {
    this.isActive = true;
    this.unsubscribedAt = undefined;
    this.unsubscribeReason = undefined;
    this.subscribedAt = new Date();
    return this.save();
};

// Statics
newsletterSchema.statics.getActiveSubscribers = function() {
    return this.find({ isActive: true });
};

newsletterSchema.statics.getSubscriberStats = function() {
    return this.aggregate([
        {
            $group: {
                _id: null,
                totalSubscribers: { $sum: 1 },
                activeSubscribers: {
                    $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] }
                },
                inactiveSubscribers: {
                    $sum: { $cond: [{ $eq: ['$isActive', false] }, 1, 0] }
                }
            }
        }
    ]);
};

const newsletterModel = mongoose.model.newsletter || mongoose.model("newsletter", newsletterSchema);

export default newsletterModel;
