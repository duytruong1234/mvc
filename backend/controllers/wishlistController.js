import wishlistModel from '../models/wishlistModel.js';
import productModel from '../models/productModel.js';

// ===== GET USER WISHLIST =====
// GET /api/wishlist - Lấy danh sách yêu thích của user
const getUserWishlist = async (req, res) => {
    try {
        const { userId } = req.body;

        console.log('📋 Getting wishlist for user:', userId);

        let wishlist = await wishlistModel
            .findOne({ userId })
            .populate({
                path: 'products.productId',
                select: 'name description price image category subCategory sizes bestseller stock stockBySize',
                match: { _id: { $exists: true } } // Chỉ populate những product tồn tại
            });

        if (!wishlist) {
            // Tạo wishlist mới nếu chưa có
            wishlist = new wishlistModel({ userId, products: [] });
            await wishlist.save();
            console.log('✅ Created new wishlist for user');
        }

        // Filter ra các sản phẩm đã bị xóa hoặc không tồn tại
        const validProducts = wishlist.products.filter(item => item.productId && item.productId._id);

        console.log(`📦 Raw wishlist products:`, wishlist.products);
        console.log(`📦 Valid products after filter:`, validProducts);
        console.log(`📦 Found ${validProducts.length} valid products in wishlist`);
        
        if (validProducts.length > 0) {
            console.log('📄 Valid products details:', validProducts.map(item => ({
                productId: item.productId._id,
                name: item.productId.name,
                addedAt: item.addedAt,
                fullProductData: !!item.productId
            })));
        }

        const responseData = {
            success: true,
            message: 'Wishlist retrieved successfully',
            wishlist: {
                _id: wishlist._id,
                userId: wishlist.userId,
                products: validProducts,
                totalItems: validProducts.length,
                updatedAt: wishlist.updatedAt
            }
        };

        console.log('📤 Sending wishlist response:', {
            success: responseData.success,
            totalItems: responseData.wishlist.totalItems,
            productsCount: responseData.wishlist.products.length
        });

        res.json(responseData);

    } catch (error) {
        console.error('❌ Error getting wishlist:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy danh sách yêu thích'
        });
    }
};

// ===== ADD TO WISHLIST =====
// POST /api/wishlist/add - Thêm sản phẩm vào wishlist
const addToWishlist = async (req, res) => {
    try {
        const { userId, productId } = req.body;

        console.log('➕ Adding to wishlist:', { userId, productId });

        if (!productId) {
            return res.status(400).json({
                success: false,
                message: 'Product ID là bắt buộc'
            });
        }

        // Kiểm tra sản phẩm có tồn tại không
        const product = await productModel.findById(productId);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Sản phẩm không tồn tại'
            });
        }

        // Tìm hoặc tạo wishlist
        let wishlist = await wishlistModel.findOne({ userId });
        if (!wishlist) {
            wishlist = new wishlistModel({ userId, products: [] });
        }

        // Kiểm tra sản phẩm đã có trong wishlist chưa
        const existingProduct = wishlist.products.find(
            item => item.productId.toString() === productId.toString()
        );

        if (existingProduct) {
            return res.json({
                success: false,
                message: 'Sản phẩm đã có trong danh sách yêu thích'
            });
        }

        // Thêm sản phẩm vào wishlist
        await wishlist.addProduct(productId);

        console.log('✅ Product added to wishlist successfully');

        res.json({
            success: true,
            message: 'Đã thêm vào danh sách yêu thích',
            totalItems: wishlist.products.length
        });

    } catch (error) {
        console.error('❌ Error adding to wishlist:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi thêm vào danh sách yêu thích'
        });
    }
};

// ===== REMOVE FROM WISHLIST =====
// POST /api/wishlist/remove - Xóa sản phẩm khỏi wishlist
const removeFromWishlist = async (req, res) => {
    try {
        const { userId, productId } = req.body;

        console.log('➖ Removing from wishlist:', { userId, productId });

        if (!productId) {
            return res.status(400).json({
                success: false,
                message: 'Product ID là bắt buộc'
            });
        }

        // Tìm wishlist
        const wishlist = await wishlistModel.findOne({ userId });
        if (!wishlist) {
            return res.status(404).json({
                success: false,
                message: 'Danh sách yêu thích không tồn tại'
            });
        }

        // Kiểm tra sản phẩm có trong wishlist không
        const existingProduct = wishlist.products.find(
            item => item.productId.toString() === productId.toString()
        );

        if (!existingProduct) {
            return res.json({
                success: false,
                message: 'Sản phẩm không có trong danh sách yêu thích'
            });
        }

        // Xóa sản phẩm khỏi wishlist
        await wishlist.removeProduct(productId);

        console.log('✅ Product removed from wishlist successfully');

        res.json({
            success: true,
            message: 'Đã xóa khỏi danh sách yêu thích',
            totalItems: wishlist.products.length
        });

    } catch (error) {
        console.error('❌ Error removing from wishlist:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi xóa khỏi danh sách yêu thích'
        });
    }
};

// ===== TOGGLE WISHLIST =====
// POST /api/wishlist/toggle - Toggle sản phẩm trong wishlist (thêm nếu chưa có, xóa nếu đã có)
const toggleWishlist = async (req, res) => {
    try {
        const { userId, productId } = req.body;

        console.log('🔄 Toggling wishlist item:', { userId, productId });

        if (!productId) {
            return res.status(400).json({
                success: false,
                message: 'Product ID là bắt buộc'
            });
        }

        // Kiểm tra sản phẩm có tồn tại không
        const product = await productModel.findById(productId);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Sản phẩm không tồn tại'
            });
        }

        // Tìm hoặc tạo wishlist
        let wishlist = await wishlistModel.findOne({ userId });
        if (!wishlist) {
            wishlist = new wishlistModel({ userId, products: [] });
            console.log('🆕 Created new wishlist for user:', userId);
        }

        // Kiểm tra sản phẩm đã có trong wishlist chưa
        const isInWishlist = wishlist.hasProduct(productId);

        console.log('🔍 Current wishlist state:', {
            userId,
            productId,
            isInWishlist,
            currentProductsCount: wishlist.products.length,
            currentProducts: wishlist.products.map(p => p.productId.toString())
        });

        if (isInWishlist) {
            // Xóa khỏi wishlist
            await wishlist.removeProduct(productId);
            console.log('✅ Product removed from wishlist');
            
            res.json({
                success: true,
                message: 'Đã xóa khỏi danh sách yêu thích',
                action: 'removed',
                isInWishlist: false,
                totalItems: wishlist.products.length
            });
        } else {
            // Thêm vào wishlist
            await wishlist.addProduct(productId);
            console.log('✅ Product added to wishlist');
            
            res.json({
                success: true,
                message: 'Đã thêm vào danh sách yêu thích',
                action: 'added',
                isInWishlist: true,
                totalItems: wishlist.products.length
            });
        }

    } catch (error) {
        console.error('❌ Error toggling wishlist:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi cập nhật danh sách yêu thích'
        });
    }
};

// ===== CHECK IF PRODUCT IN WISHLIST =====
// POST /api/wishlist/check - Kiểm tra sản phẩm có trong wishlist không
const checkProductInWishlist = async (req, res) => {
    try {
        const { userId, productId } = req.body;

        if (!productId) {
            return res.status(400).json({
                success: false,
                message: 'Product ID là bắt buộc'
            });
        }

        const wishlist = await wishlistModel.findOne({ userId });
        const isInWishlist = wishlist ? wishlist.hasProduct(productId) : false;

        res.json({
            success: true,
            isInWishlist: isInWishlist
        });

    } catch (error) {
        console.error('❌ Error checking wishlist:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi kiểm tra danh sách yêu thích'
        });
    }
};

// ===== CLEAR WISHLIST =====
// POST /api/wishlist/clear - Xóa toàn bộ wishlist
const clearWishlist = async (req, res) => {
    try {
        const { userId } = req.body;

        console.log('🗑️ Clearing wishlist for user:', userId);

        const wishlist = await wishlistModel.findOne({ userId });
        if (!wishlist) {
            return res.json({
                success: true,
                message: 'Danh sách yêu thích đã trống'
            });
        }

        wishlist.products = [];
        await wishlist.save();

        console.log('✅ Wishlist cleared successfully');

        res.json({
            success: true,
            message: 'Đã xóa toàn bộ danh sách yêu thích',
            totalItems: 0
        });

    } catch (error) {
        console.error('❌ Error clearing wishlist:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi xóa danh sách yêu thích'
        });
    }
};

export {
    getUserWishlist,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    checkProductInWishlist,
    clearWishlist
};
