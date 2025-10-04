import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'product',
        required: true,
        index: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true,
        index: true
    },
    rating: {
        type: Number,
        required: true,
        min: [1, 'Rating must be at least 1'],
        max: [5, 'Rating cannot exceed 5']
    },
    comment: {
        type: String,
        required: true,
        trim: true,
        maxlength: [1000, 'Comment cannot exceed 1000 characters']
    },
    // Kiểm tra người dùng đã mua sản phẩm chưa
    verifiedPurchase: {
        type: Boolean,
        default: false
    },
    orderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'order'
    },
    // Trạng thái review
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'approved'
    },
    // Admin có thể reply review
    adminReply: {
        message: String,
        repliedAt: Date,
        repliedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'user'
        }
    },
    // Helpful votes
    helpfulVotes: {
        type: Number,
        default: 0
    },
    // Users who voted this review helpful
    helpfulBy: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user'
    }]
}, {
    timestamps: true
});

// Compound index để đảm bảo 1 user chỉ review 1 lần cho 1 sản phẩm
reviewSchema.index({ productId: 1, userId: 1 }, { unique: true });

// Index for queries
reviewSchema.index({ productId: 1, createdAt: -1 });
reviewSchema.index({ rating: 1 });
reviewSchema.index({ verifiedPurchase: 1 });

// Virtual field to populate user info
reviewSchema.virtual('userInfo', {
    ref: 'user',
    localField: 'userId',
    foreignField: '_id',
    justOne: true
});

// Method để kiểm tra user đã mua sản phẩm chưa
reviewSchema.methods.checkVerifiedPurchase = async function() {
    const OrderModel = mongoose.model('order');
    
    const order = await OrderModel.findOne({
        userId: this.userId,
        'items.productId': this.productId,
        status: { $in: ['Delivered', 'Order Placed', 'Packing', 'Shipped', 'Out for delivery'] }
    });
    
    if (order) {
        this.verifiedPurchase = true;
        this.orderId = order._id;
        await this.save();
    }
    
    return this.verifiedPurchase;
};

// Static method để tính rating trung bình của sản phẩm
reviewSchema.statics.calculateProductRating = async function(productId) {
    const result = await this.aggregate([
        { $match: { productId: new mongoose.Types.ObjectId(productId), status: 'approved' } },
        {
            $group: {
                _id: null,
                averageRating: { $avg: '$rating' },
                totalReviews: { $sum: 1 },
                ratingBreakdown: {
                    $push: '$rating'
                }
            }
        }
    ]);
    
    if (result.length === 0) {
        return {
            averageRating: 0,
            totalReviews: 0,
            ratingBreakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
        };
    }
    
    const ratings = result[0].ratingBreakdown;
    const breakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    
    ratings.forEach(rating => {
        breakdown[rating] = (breakdown[rating] || 0) + 1;
    });
    
    return {
        averageRating: Math.round(result[0].averageRating * 10) / 10, // Round to 1 decimal
        totalReviews: result[0].totalReviews,
        ratingBreakdown: breakdown
    };
};

// Static method để lấy reviews của sản phẩm với pagination
reviewSchema.statics.getProductReviews = function(productId, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = -1) {
    const skip = (page - 1) * limit;
    
    return this.find({ 
        productId: new mongoose.Types.ObjectId(productId), 
        status: 'approved' 
    })
    .populate('userId', 'name avatar')
    .sort({ [sortBy]: sortOrder })
    .skip(skip)
    .limit(limit);
};

const reviewModel = mongoose.model('review', reviewSchema);

export default reviewModel;
