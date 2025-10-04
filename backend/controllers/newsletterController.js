import newsletterModel from "../models/newsletterModel.js";

// ========== SUBSCRIBER MANAGEMENT ==========

// 1. Subscribe to newsletter
const subscribe = async (req, res) => {
    try {
        const { email, preferences, source } = req.body;

        // Validation
        if (!email) {
            return res.json({ 
                success: false, 
                message: "Vui lòng nhập địa chỉ email" 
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

        // Check if email already exists
        const existingSubscriber = await newsletterModel.findOne({ 
            email: email.toLowerCase() 
        });

        if (existingSubscriber) {
            if (existingSubscriber.isActive) {
                return res.json({ 
                    success: false, 
                    message: "Email này đã được đăng ký nhận tin" 
                });
            } else {
                // Reactivate subscription
                existingSubscriber.isActive = true;
                existingSubscriber.subscribedAt = new Date();
                existingSubscriber.unsubscribedAt = undefined;
                existingSubscriber.unsubscribeReason = undefined;
                
                if (preferences) {
                    existingSubscriber.preferences = { ...existingSubscriber.preferences, ...preferences };
                }
                
                await existingSubscriber.save();
                
                return res.json({ 
                    success: true, 
                    message: "Đã kích hoạt lại đăng ký nhận tin thành công!",
                    subscriber: {
                        email: existingSubscriber.email,
                        subscribedAt: existingSubscriber.subscribedAt,
                        preferences: existingSubscriber.preferences
                    }
                });
            }
        }

        // Get client info
        const ipAddress = req.ip || req.connection.remoteAddress;
        const userAgent = req.get('User-Agent');

        // Create new subscriber
        const newSubscriber = new newsletterModel({
            email: email.toLowerCase(),
            preferences: preferences || {},
            source: source || 'website',
            ipAddress,
            userAgent
        });

        await newSubscriber.save();

        res.json({ 
            success: true, 
            message: "Đăng ký nhận tin thành công! Cảm ơn bạn đã quan tâm.",
            subscriber: {
                email: newSubscriber.email,
                subscribedAt: newSubscriber.subscribedAt,
                preferences: newSubscriber.preferences
            }
        });

    } catch (error) {
        console.log('Subscribe error:', error);
        
        if (error.code === 11000) {
            return res.json({ 
                success: false, 
                message: "Email này đã được đăng ký" 
            });
        }
        
        res.json({ 
            success: false, 
            message: "Có lỗi xảy ra. Vui lòng thử lại sau." 
        });
    }
};

// 2. Unsubscribe from newsletter
const unsubscribe = async (req, res) => {
    try {
        const { email, reason } = req.body;

        if (!email) {
            return res.json({ 
                success: false, 
                message: "Vui lòng nhập địa chỉ email" 
            });
        }

        const subscriber = await newsletterModel.findOne({ 
            email: email.toLowerCase() 
        });

        if (!subscriber) {
            return res.json({ 
                success: false, 
                message: "Không tìm thấy email này trong danh sách đăng ký" 
            });
        }

        if (!subscriber.isActive) {
            return res.json({ 
                success: false, 
                message: "Email này đã được hủy đăng ký trước đó" 
            });
        }

        await subscriber.unsubscribe(reason);

        res.json({ 
            success: true, 
            message: "Đã hủy đăng ký nhận tin thành công. Chúng tôi rất tiếc khi bạn rời đi." 
        });

    } catch (error) {
        console.log('Unsubscribe error:', error);
        res.json({ 
            success: false, 
            message: "Có lỗi xảy ra. Vui lòng thử lại sau." 
        });
    }
};

// 3. Update preferences
const updatePreferences = async (req, res) => {
    try {
        const { email, preferences } = req.body;

        if (!email || !preferences) {
            return res.json({ 
                success: false, 
                message: "Thiếu thông tin email hoặc preferences" 
            });
        }

        const subscriber = await newsletterModel.findOne({ 
            email: email.toLowerCase(),
            isActive: true
        });

        if (!subscriber) {
            return res.json({ 
                success: false, 
                message: "Không tìm thấy subscription hoạt động cho email này" 
            });
        }

        subscriber.preferences = { ...subscriber.preferences, ...preferences };
        subscriber.lastInteraction = new Date();
        await subscriber.save();

        res.json({ 
            success: true, 
            message: "Cập nhật tùy chọn nhận tin thành công",
            preferences: subscriber.preferences
        });

    } catch (error) {
        console.log('Update preferences error:', error);
        res.json({ 
            success: false, 
            message: "Có lỗi xảy ra. Vui lòng thử lại sau." 
        });
    }
};

// 4. Check subscription status
const checkStatus = async (req, res) => {
    try {
        const { email } = req.params;

        if (!email) {
            return res.json({ 
                success: false, 
                message: "Vui lòng nhập địa chỉ email" 
            });
        }

        const subscriber = await newsletterModel.findOne({ 
            email: email.toLowerCase() 
        });

        if (!subscriber) {
            return res.json({ 
                success: true, 
                isSubscribed: false,
                message: "Email chưa được đăng ký" 
            });
        }

        res.json({ 
            success: true, 
            isSubscribed: subscriber.isActive,
            subscriber: {
                email: subscriber.email,
                isActive: subscriber.isActive,
                subscribedAt: subscriber.subscribedAt,
                preferences: subscriber.preferences,
                unsubscribedAt: subscriber.unsubscribedAt
            }
        });

    } catch (error) {
        console.log('Check status error:', error);
        res.json({ 
            success: false, 
            message: "Có lỗi xảy ra" 
        });
    }
};

// ========== ADMIN FUNCTIONS ==========

// 5. Get all subscribers (Admin only)
const getAllSubscribers = async (req, res) => {
    try {
        const { page = 1, limit = 50, status = 'all' } = req.query;

        let filter = {};
        if (status === 'active') filter.isActive = true;
        if (status === 'inactive') filter.isActive = false;

        const subscribers = await newsletterModel.find(filter)
            .sort({ subscribedAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .select('-__v');

        const total = await newsletterModel.countDocuments(filter);

        res.json({ 
            success: true, 
            subscribers,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalItems: total,
                itemsPerPage: parseInt(limit)
            }
        });

    } catch (error) {
        console.log('Get subscribers error:', error);
        res.json({ 
            success: false, 
            message: "Có lỗi xảy ra" 
        });
    }
};

// 6. Get subscription statistics (Admin only)
const getStats = async (req, res) => {
    try {
        const stats = await newsletterModel.getSubscriberStats();
        
        // Additional stats
        const totalSubscribers = await newsletterModel.countDocuments();
        const activeSubscribers = await newsletterModel.countDocuments({ isActive: true });
        const inactiveSubscribers = await newsletterModel.countDocuments({ isActive: false });
        
        // Recent subscriptions (last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const recentSubscriptions = await newsletterModel.countDocuments({
            subscribedAt: { $gte: thirtyDaysAgo },
            isActive: true
        });

        // Subscription sources
        const sourceStats = await newsletterModel.aggregate([
            { $match: { isActive: true } },
            { $group: { _id: '$source', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        // Unsubscribe reasons
        const unsubscribeReasons = await newsletterModel.aggregate([
            { $match: { isActive: false, unsubscribeReason: { $exists: true } } },
            { $group: { _id: '$unsubscribeReason', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        res.json({ 
            success: true, 
            stats: {
                total: totalSubscribers,
                active: activeSubscribers,
                inactive: inactiveSubscribers,
                recentSubscriptions,
                sourceBreakdown: sourceStats,
                unsubscribeReasons,
                conversionRate: totalSubscribers > 0 ? 
                    Math.round((activeSubscribers / totalSubscribers) * 100) : 0
            }
        });

    } catch (error) {
        console.log('Get stats error:', error);
        res.json({ 
            success: false, 
            message: "Có lỗi xảy ra" 
        });
    }
};

// 7. Bulk operations (Admin only)
const bulkOperation = async (req, res) => {
    try {
        const { operation, emails, reason } = req.body;

        if (!operation || !emails || !Array.isArray(emails)) {
            return res.json({ 
                success: false, 
                message: "Thiếu thông tin operation hoặc emails" 
            });
        }

        let result;
        
        switch (operation) {
            case 'unsubscribe':
                result = await newsletterModel.updateMany(
                    { email: { $in: emails.map(e => e.toLowerCase()) } },
                    { 
                        isActive: false, 
                        unsubscribedAt: new Date(),
                        unsubscribeReason: reason || 'admin_action'
                    }
                );
                break;
                
            case 'resubscribe':
                result = await newsletterModel.updateMany(
                    { email: { $in: emails.map(e => e.toLowerCase()) } },
                    { 
                        isActive: true, 
                        subscribedAt: new Date(),
                        $unset: { unsubscribedAt: 1, unsubscribeReason: 1 }
                    }
                );
                break;
                
            case 'delete':
                result = await newsletterModel.deleteMany(
                    { email: { $in: emails.map(e => e.toLowerCase()) } }
                );
                break;
                
            default:
                return res.json({ 
                    success: false, 
                    message: "Operation không hợp lệ" 
                });
        }

        res.json({ 
            success: true, 
            message: `Đã thực hiện ${operation} cho ${result.modifiedCount || result.deletedCount} email`,
            result
        });

    } catch (error) {
        console.log('Bulk operation error:', error);
        res.json({ 
            success: false, 
            message: "Có lỗi xảy ra" 
        });
    }
};

export {
    // Public APIs
    subscribe,
    unsubscribe,
    updatePreferences,
    checkStatus,
    
    // Admin APIs
    getAllSubscribers,
    getStats,
    bulkOperation
};
