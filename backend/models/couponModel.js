import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true,
        maxlength: 20
    },
    discountType: {
        type: String,
        required: true,
        enum: ['Percent', 'FixedAmount', 'FreeShipping']
    },
    discountValue: {
        type: Number,
        required: true,
        min: 0
    },
    minOrderValue: {
        type: Number,
        default: 0,
        min: 0
    },
    maxDiscountAmount: {
        type: Number,
        default: null // Giới hạn số tiền giảm tối đa (cho loại Percent)
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },
    usageLimit: {
        type: Number,
        default: null // null = unlimited
    },
    usedCount: {
        type: Number,
        default: 0
    },
    userLimit: {
        type: Number,
        default: 1 // Mỗi user được dùng bao nhiêu lần
    },
    status: {
        type: String,
        enum: ['Active', 'Expired', 'Disabled'],
        default: 'Active'
    },
    description: {
        type: String,
        maxlength: 200
    },
    // Tracking usage by users
    usedBy: [{
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'user'
        },
        usedAt: {
            type: Date,
            default: Date.now
        },
        orderAmount: Number,
        discountAmount: Number
    }],
    // Applicable conditions
    applicableProducts: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'product'
    }],
    applicableCategories: [String],
    excludeProducts: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'product'
    }],
    excludeCategories: [String],
    // Creator and timestamps
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        default: null // Allow null for admin-created coupons
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Index for performance
couponSchema.index({ code: 1 });
couponSchema.index({ status: 1, startDate: 1, endDate: 1 });

// Pre-save middleware to update timestamps
couponSchema.pre('save', function(next) {
    this.updatedAt = new Date();
    next();
});

// Instance methods
couponSchema.methods.isValid = function() {
    const now = new Date();
    return this.status === 'Active' && 
           this.startDate <= now && 
           this.endDate >= now &&
           (this.usageLimit === null || this.usedCount < this.usageLimit);
};

couponSchema.methods.canUserUse = function(userId) {
    const userUsageCount = this.usedBy.filter(usage => 
        usage.userId.toString() === userId.toString()
    ).length;
    return userUsageCount < this.userLimit;
};

couponSchema.methods.calculateDiscount = function(orderAmount, cartItems = []) {
    if (!this.isValid()) {
        return { valid: false, message: 'Mã giảm giá không hợp lệ hoặc đã hết hạn' };
    }

    if (orderAmount < this.minOrderValue) {
        return { 
            valid: false, 
            message: `Đơn hàng tối thiểu ${this.minOrderValue.toLocaleString()}đ để sử dụng mã này` 
        };
    }

    let discountAmount = 0;

    switch (this.discountType) {
        case 'Percent':
            discountAmount = (orderAmount * this.discountValue) / 100;
            if (this.maxDiscountAmount && discountAmount > this.maxDiscountAmount) {
                discountAmount = this.maxDiscountAmount;
            }
            break;
        case 'FixedAmount':
            discountAmount = Math.min(this.discountValue, orderAmount);
            break;
        case 'FreeShipping':
            // Sẽ được xử lý riêng trong logic checkout
            discountAmount = 0;
            break;
    }

    return {
        valid: true,
        discountAmount: Math.round(discountAmount),
        discountType: this.discountType,
        code: this.code,
        description: this.description
    };
};

const couponModel = mongoose.model('coupon', couponSchema);

export default couponModel;
