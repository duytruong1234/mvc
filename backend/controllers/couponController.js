import couponModel from '../models/couponModel.js';
import userModel from '../models/userModel.js';

// Apply coupon code
const applyCoupon = async (req, res) => {
    try {
        const { code, orderAmount, cartItems, userId } = req.body;

        if (!code || !orderAmount || !userId) {
            return res.json({ 
                success: false, 
                message: 'Thiếu thông tin bắt buộc' 
            });
        }

        // Find coupon by code
        const coupon = await couponModel.findOne({ 
            code: code.toUpperCase() 
        });

        if (!coupon) {
            return res.json({ 
                success: false, 
                message: 'Mã giảm giá không tồn tại' 
            });
        }

        // Check if coupon is valid
        if (!coupon.isValid()) {
            return res.json({ 
                success: false, 
                message: 'Mã giảm giá đã hết hạn hoặc không còn hiệu lực' 
            });
        }

        // Check if user can use this coupon
        if (!coupon.canUserUse(userId)) {
            return res.json({ 
                success: false, 
                message: `Bạn đã sử dụng hết lượt cho mã giảm giá này (tối đa ${coupon.userLimit} lần)` 
            });
        }

        // Calculate discount
        const discountResult = coupon.calculateDiscount(orderAmount, cartItems);

        if (!discountResult.valid) {
            return res.json({ 
                success: false, 
                message: discountResult.message 
            });
        }

        res.json({
            success: true,
            message: 'Áp dụng mã giảm giá thành công',
            coupon: {
                code: coupon.code,
                discountType: coupon.discountType,
                discountAmount: discountResult.discountAmount,
                description: coupon.description,
                couponId: coupon._id
            }
        });

    } catch (error) {
        console.error('Apply coupon error:', error);
        res.json({ 
            success: false, 
            message: 'Lỗi hệ thống khi áp dụng mã giảm giá' 
        });
    }
};

// Confirm coupon usage (called when order is placed)
const useCoupon = async (req, res) => {
    try {
        const { couponId, userId, orderAmount, discountAmount } = req.body;

        const coupon = await couponModel.findById(couponId);
        if (!coupon) {
            return res.json({ 
                success: false, 
                message: 'Mã giảm giá không tồn tại' 
            });
        }

        // Double check validity
        if (!coupon.isValid() || !coupon.canUserUse(userId)) {
            return res.json({ 
                success: false, 
                message: 'Mã giảm giá không còn hiệu lực' 
            });
        }

        // Record usage
        coupon.usedBy.push({
            userId,
            usedAt: new Date(),
            orderAmount,
            discountAmount
        });
        coupon.usedCount += 1;

        await coupon.save();

        res.json({
            success: true,
            message: 'Đã ghi nhận sử dụng mã giảm giá'
        });

    } catch (error) {
        console.error('Use coupon error:', error);
        res.json({ 
            success: false, 
            message: 'Lỗi hệ thống khi ghi nhận sử dụng mã giảm giá' 
        });
    }
};

// Get all available coupons for user
const getAvailableCoupons = async (req, res) => {
    try {
        const { userId } = req.query;
        const now = new Date();

        const coupons = await couponModel.find({
            status: 'Active',
            startDate: { $lte: now },
            endDate: { $gte: now },
            $or: [
                { usageLimit: null },
                { $expr: { $lt: ['$usedCount', '$usageLimit'] } }
            ]
        }).select('code discountType discountValue minOrderValue description maxDiscountAmount');

        // Filter coupons user can still use
        const availableCoupons = coupons.filter(coupon => 
            !userId || coupon.canUserUse(userId)
        );

        res.json({
            success: true,
            coupons: availableCoupons
        });

    } catch (error) {
        console.error('Get available coupons error:', error);
        res.json({ 
            success: false, 
            message: 'Lỗi hệ thống khi lấy danh sách mã giảm giá' 
        });
    }
};

// Admin: Create new coupon
const createCoupon = async (req, res) => {
    try {
        const {
            code,
            discountType,
            discountValue,
            minOrderValue,
            maxDiscountAmount,
            startDate,
            endDate,
            usageLimit,
            userLimit,
            description,
            applicableProducts,
            applicableCategories,
            excludeProducts,
            excludeCategories
        } = req.body;

        // Validate required fields
        if (!code || !discountType || !discountValue || !startDate || !endDate) {
            return res.json({ 
                success: false, 
                message: 'Thiếu thông tin bắt buộc' 
            });
        }

        // Check if code already exists
        const existingCoupon = await couponModel.findOne({ 
            code: code.toUpperCase() 
        });
        
        if (existingCoupon) {
            return res.json({ 
                success: false, 
                message: 'Mã giảm giá đã tồn tại' 
            });
        }

        // Validate dates
        if (new Date(startDate) >= new Date(endDate)) {
            return res.json({ 
                success: false, 
                message: 'Ngày kết thúc phải sau ngày bắt đầu' 
            });
        }

        // Create coupon
        const newCoupon = new couponModel({
            code: code.toUpperCase(),
            discountType,
            discountValue,
            minOrderValue: minOrderValue || 0,
            maxDiscountAmount,
            startDate: new Date(startDate),
            endDate: new Date(endDate),
            usageLimit,
            userLimit: userLimit || 1,
            description,
            applicableProducts: applicableProducts || [],
            applicableCategories: applicableCategories || [],
            excludeProducts: excludeProducts || [],
            excludeCategories: excludeCategories || [],
            createdBy: req.userId || null // Handle null case for admin
        });

        await newCoupon.save();

        res.json({
            success: true,
            message: 'Tạo mã giảm giá thành công',
            coupon: newCoupon
        });

    } catch (error) {
        console.error('Create coupon error:', error);
        res.json({ 
            success: false, 
            message: 'Lỗi hệ thống khi tạo mã giảm giá' 
        });
    }
};

// Admin: Get all coupons
const getAllCoupons = async (req, res) => {
    try {
        const { page = 1, limit = 10, status, search } = req.query;
        
        let query = {};
        
        if (status && status !== 'all') {
            query.status = status;
        }
        
        if (search) {
            query.$or = [
                { code: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        const coupons = await couponModel.find(query)
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await couponModel.countDocuments(query);

        res.json({
            success: true,
            coupons,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            totalCoupons: total
        });

    } catch (error) {
        console.error('Get all coupons error:', error);
        res.json({ 
            success: false, 
            message: 'Lỗi hệ thống khi lấy danh sách mã giảm giá' 
        });
    }
};

// Admin: Update coupon
const updateCoupon = async (req, res) => {
    try {
        const { couponId } = req.params;
        const updateData = req.body;

        // Remove fields that shouldn't be updated
        delete updateData._id;
        delete updateData.usedCount;
        delete updateData.usedBy;
        delete updateData.createdAt;
        delete updateData.createdBy;

        const coupon = await couponModel.findByIdAndUpdate(
            couponId,
            { ...updateData, updatedAt: new Date() },
            { new: true }
        );

        if (!coupon) {
            return res.json({ 
                success: false, 
                message: 'Mã giảm giá không tồn tại' 
            });
        }

        res.json({
            success: true,
            message: 'Cập nhật mã giảm giá thành công',
            coupon
        });

    } catch (error) {
        console.error('Update coupon error:', error);
        res.json({ 
            success: false, 
            message: 'Lỗi hệ thống khi cập nhật mã giảm giá' 
        });
    }
};

// Admin: Delete coupon
const deleteCoupon = async (req, res) => {
    try {
        const { couponId } = req.params;

        const coupon = await couponModel.findByIdAndDelete(couponId);

        if (!coupon) {
            return res.json({ 
                success: false, 
                message: 'Mã giảm giá không tồn tại' 
            });
        }

        res.json({
            success: true,
            message: 'Xóa mã giảm giá thành công'
        });

    } catch (error) {
        console.error('Delete coupon error:', error);
        res.json({ 
            success: false, 
            message: 'Lỗi hệ thống khi xóa mã giảm giá' 
        });
    }
};

// Admin: Get coupon statistics
const getCouponStats = async (req, res) => {
    try {
        const now = new Date();
        
        const stats = await couponModel.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 },
                    totalUsed: { $sum: '$usedCount' }
                }
            }
        ]);

        const activeExpiringSoon = await couponModel.countDocuments({
            status: 'Active',
            endDate: { 
                $gte: now, 
                $lte: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) // 7 days
            }
        });

        res.json({
            success: true,
            stats: {
                byStatus: stats,
                expiringSoon: activeExpiringSoon
            }
        });

    } catch (error) {
        console.error('Get coupon stats error:', error);
        res.json({ 
            success: false, 
            message: 'Lỗi hệ thống khi lấy thống kê mã giảm giá' 
        });
    }
};

export {
    applyCoupon,
    useCoupon,
    getAvailableCoupons,
    createCoupon,
    getAllCoupons,
    updateCoupon,
    deleteCoupon,
    getCouponStats
};
