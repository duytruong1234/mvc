import reviewModel from "../models/reviewModel.js";
import productModel from "../models/productModel.js";
import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";

// Thêm review mới
const addReview = async (req, res) => {
    try {
        const { productId, rating, comment } = req.body;
        const userId = req.body.userId; // Get userId directly from middleware

        console.log('=== ADD REVIEW DEBUG ===');
        console.log('req.body:', req.body);
        console.log('userId from req.body.userId:', userId);
        console.log('productId:', productId);
        console.log('rating:', rating);
        console.log('comment:', comment);
        
        if (!userId) {
            console.log('ERROR: userId is missing from req.body');
            return res.json({ success: false, message: "User authentication failed" });
        }

        // Validate input
        if (!productId || !rating || !comment) {
            return res.json({ success: false, message: "All fields are required" });
        }

        if (!userId) {
            return res.json({ success: false, message: "User authentication required" });
        }

        if (rating < 1 || rating > 5) {
            return res.json({ success: false, message: "Rating must be between 1 and 5" });
        }

        // Kiểm tra sản phẩm tồn tại
        const product = await productModel.findById(productId);
        if (!product) {
            return res.json({ success: false, message: "Product not found" });
        }

        // Kiểm tra user đã review sản phẩm này chưa
        const existingReview = await reviewModel.findOne({ productId, userId });
        if (existingReview) {
            return res.json({ success: false, message: "You have already reviewed this product" });
        }

        // Kiểm tra user đã mua sản phẩm chưa
        const order = await orderModel.findOne({
            userId: userId,
            'items.productId': productId,
            status: { $in: ['Delivered', 'Order Placed', 'Packing', 'Shipped', 'Out for delivery'] }
        });

        // Tạo review mới
        const reviewData = {
            productId,
            userId,
            rating: Number(rating),
            comment: comment.trim(),
            verifiedPurchase: !!order,
            orderId: order ? order._id : null
        };

        const review = new reviewModel(reviewData);
        await review.save();

        // Cập nhật rating của sản phẩm
        await updateProductRating(productId);

        res.json({ 
            success: true, 
            message: "Review added successfully",
            review: review
        });

    } catch (error) {
        console.log('Error adding review:', error);
        res.json({ success: false, message: error.message });
    }
};

// Lấy reviews của sản phẩm
const getProductReviews = async (req, res) => {
    try {
        const { productId } = req.body;
        const page = parseInt(req.body.page) || 1;
        const limit = parseInt(req.body.limit) || 10;
        const sortBy = req.body.sortBy || 'createdAt';
        const sortOrder = req.body.sortOrder || -1;

        if (!productId) {
            return res.json({ success: false, message: "Product ID is required" });
        }

        // Lấy reviews với pagination
        const reviews = await reviewModel.getProductReviews(productId, page, limit, sortBy, sortOrder);
        
        // Lấy thống kê rating
        const ratingStats = await reviewModel.calculateProductRating(productId);
        
        // Tính tổng số trang
        const totalReviews = await reviewModel.countDocuments({ 
            productId, 
            status: 'approved' 
        });
        const totalPages = Math.ceil(totalReviews / limit);

        res.json({
            success: true,
            reviews,
            ratingStats,
            pagination: {
                currentPage: page,
                totalPages,
                totalReviews,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1
            }
        });

    } catch (error) {
        console.log('Error getting reviews:', error);
        res.json({ success: false, message: error.message });
    }
};

// Cập nhật review
const updateReview = async (req, res) => {
    try {
        const { reviewId, rating, comment } = req.body;
        const userId = req.user.id;

        if (!reviewId || !rating || !comment) {
            return res.json({ success: false, message: "All fields are required" });
        }

        if (rating < 1 || rating > 5) {
            return res.json({ success: false, message: "Rating must be between 1 and 5" });
        }

        // Tìm review và kiểm tra quyền sở hữu
        const review = await reviewModel.findOne({ _id: reviewId, userId });
        if (!review) {
            return res.json({ success: false, message: "Review not found or you don't have permission" });
        }

        // Cập nhật review
        review.rating = Number(rating);
        review.comment = comment.trim();
        await review.save();

        // Cập nhật lại rating của sản phẩm
        await updateProductRating(review.productId);

        res.json({ 
            success: true, 
            message: "Review updated successfully",
            review
        });

    } catch (error) {
        console.log('Error updating review:', error);
        res.json({ success: false, message: error.message });
    }
};

// Xóa review
const deleteReview = async (req, res) => {
    try {
        const { reviewId } = req.body;
        const userId = req.user.id;

        if (!reviewId) {
            return res.json({ success: false, message: "Review ID is required" });
        }

        // Tìm review và kiểm tra quyền sở hữu
        const review = await reviewModel.findOne({ _id: reviewId, userId });
        if (!review) {
            return res.json({ success: false, message: "Review not found or you don't have permission" });
        }

        const productId = review.productId;

        // Xóa review
        await reviewModel.findByIdAndDelete(reviewId);

        // Cập nhật lại rating của sản phẩm
        await updateProductRating(productId);

        res.json({ 
            success: true, 
            message: "Review deleted successfully"
        });

    } catch (error) {
        console.log('Error deleting review:', error);
        res.json({ success: false, message: error.message });
    }
};

// Đánh dấu review hữu ích
const markReviewHelpful = async (req, res) => {
    try {
        const { reviewId } = req.body;
        const userId = req.user.id;

        if (!reviewId) {
            return res.json({ success: false, message: "Review ID is required" });
        }

        const review = await reviewModel.findById(reviewId);
        if (!review) {
            return res.json({ success: false, message: "Review not found" });
        }

        // Kiểm tra user đã vote chưa
        const hasVoted = review.helpfulBy.includes(userId);
        
        if (hasVoted) {
            // Bỏ vote
            review.helpfulBy.pull(userId);
            review.helpfulVotes -= 1;
        } else {
            // Thêm vote
            review.helpfulBy.push(userId);
            review.helpfulVotes += 1;
        }

        await review.save();

        res.json({ 
            success: true, 
            message: hasVoted ? "Vote removed" : "Marked as helpful",
            helpfulVotes: review.helpfulVotes,
            hasVoted: !hasVoted
        });

    } catch (error) {
        console.log('Error marking review helpful:', error);
        res.json({ success: false, message: error.message });
    }
};

// Lấy reviews của user
const getUserReviews = async (req, res) => {
    try {
        const { userId } = req.body; // Từ middleware auth
        console.log('getUserReviews - userId from body:', userId);
        console.log('getUserReviews - req.body:', req.body);
        
        if (!userId) {
            return res.json({ success: false, message: "User ID not found" });
        }
        
        const page = parseInt(req.body.page) || 1;
        const limit = parseInt(req.body.limit) || 10;

        const skip = (page - 1) * limit;

        const reviews = await reviewModel.find({ userId })
            .populate('productId', 'name image price')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalReviews = await reviewModel.countDocuments({ userId });
        const totalPages = Math.ceil(totalReviews / limit);

        res.json({
            success: true,
            reviews,
            pagination: {
                currentPage: page,
                totalPages,
                totalReviews,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1
            }
        });

    } catch (error) {
        console.log('Error getting user reviews:', error);
        res.json({ success: false, message: error.message });
    }
};

// Admin: Lấy tất cả reviews
const getAllReviews = async (req, res) => {
    try {
        const page = parseInt(req.body.page) || 1;
        const limit = parseInt(req.body.limit) || 20;
        const status = req.body.status || 'all';

        const skip = (page - 1) * limit;
        let query = {};

        if (status !== 'all') {
            query.status = status;
        }

        const reviews = await reviewModel.find(query)
            .populate('userId', 'name email')
            .populate('productId', 'name image')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalReviews = await reviewModel.countDocuments(query);
        const totalPages = Math.ceil(totalReviews / limit);

        res.json({
            success: true,
            reviews,
            pagination: {
                currentPage: page,
                totalPages,
                totalReviews
            }
        });

    } catch (error) {
        console.log('Error getting all reviews:', error);
        res.json({ success: false, message: error.message });
    }
};

// Admin: Cập nhật trạng thái review
const updateReviewStatus = async (req, res) => {
    try {
        const { reviewId, status } = req.body;

        if (!reviewId || !status) {
            return res.json({ success: false, message: "Review ID and status are required" });
        }

        if (!['pending', 'approved', 'rejected'].includes(status)) {
            return res.json({ success: false, message: "Invalid status" });
        }

        const review = await reviewModel.findById(reviewId);
        if (!review) {
            return res.json({ success: false, message: "Review not found" });
        }

        review.status = status;
        await review.save();

        // Cập nhật lại rating của sản phẩm
        await updateProductRating(review.productId);

        res.json({ 
            success: true, 
            message: `Review ${status} successfully`
        });

    } catch (error) {
        console.log('Error updating review status:', error);
        res.json({ success: false, message: error.message });
    }
};

// Hàm helper để cập nhật rating của sản phẩm
const updateProductRating = async (productId) => {
    try {
        const ratingData = await reviewModel.calculateProductRating(productId);
        await productModel.findByIdAndUpdate(productId, {
            averageRating: ratingData.averageRating,
            totalReviews: ratingData.totalReviews,
            ratingBreakdown: ratingData.ratingBreakdown
        });
    } catch (error) {
        console.log('Error updating product rating:', error);
    }
};

export { 
    addReview, 
    getProductReviews, 
    updateReview, 
    deleteReview, 
    markReviewHelpful, 
    getUserReviews,
    getAllReviews,
    updateReviewStatus
};
