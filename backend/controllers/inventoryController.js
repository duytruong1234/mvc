// controllers/inventoryController.js
import productModel from '../models/productModel.js';
import { 
    addProductStock, 
    reduceProductStock, 
    getLowStockProducts as getLowStockItems, 
    getOutOfStockProducts as getOutOfStockItems 
} from '../utils/stockManager.js';
import { emitStats } from './orderStatsController.js';

// ===== INVENTORY MANAGEMENT ENDPOINTS =====

// GET /api/inventory - Get all products with inventory details
export const getAllInventory = async (req, res) => {
    try {
        const { 
            page = 1, 
            limit = 10, 
            category, 
            status, 
            lowStock,
            search,
            sortBy = 'lastStockUpdate',
            sortOrder = 'desc'
        } = req.query;

        // Build filter
        const filter = {};
        if (category) filter.category = category;
        if (status) filter.status = status;
        if (lowStock === 'true') {
            filter.$expr = { $lte: ['$stock', '$reorderPoint'] };
        }
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { sku: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        // Build sort
        const sort = {};
        sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

        const products = await productModel
            .find(filter)
            .sort(sort)
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .populate('createdBy updatedBy', 'name email')
            .exec();

        const total = await productModel.countDocuments(filter);

        // Calculate summary statistics
        const lowStockCount = await productModel.countDocuments({
            $expr: { $lte: ['$stock', '$reorderPoint'] }
        });
        
        const outOfStockCount = await productModel.countDocuments({
            stock: { $lte: 0 }
        });

        const totalStockValue = await productModel.aggregate([
            { $match: filter },
            { $group: { _id: null, totalValue: { $sum: { $multiply: ['$stock', '$price'] } } } }
        ]);

        res.json({
            success: true,
            data: products,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalItems: total,
                itemsPerPage: parseInt(limit)
            },
            summary: {
                lowStockCount,
                outOfStockCount,
                totalStockValue: totalStockValue[0]?.totalValue || 0
            }
        });
    } catch (error) {
        console.error('Error fetching inventory:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET /api/inventory/:id - Get single product inventory details
export const getProductInventory = async (req, res) => {
    try {
        const product = await productModel
            .findById(req.params.id)
            .populate('stockHistory.userId', 'name email')
            .populate('stockHistory.orderId', 'status date')
            .exec();

        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        res.json({
            success: true,
            data: product
        });
    } catch (error) {
        console.error('Error fetching product inventory:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// PUT /api/inventory/:id/stock - Update product stock
export const updateStock = async (req, res) => {
    try {
        const { quantity, operation, reason, userId } = req.body;
        
        if (!quantity || !operation || !reason) {
            return res.status(400).json({ 
                success: false, 
                message: 'Quantity, operation (add/reduce/adjust), and reason are required' 
            });
        }

        const product = await productModel.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        let updatedProduct;
        
        switch (operation) {
            case 'add':
                updatedProduct = await product.addStock(quantity, reason, userId);
                break;
            case 'reduce':
                updatedProduct = await product.reduceStock(quantity, null, reason);
                break;
            case 'adjust':
                updatedProduct = await product.adjustStock(quantity, reason, userId);
                break;
            default:
                return res.status(400).json({ 
                    success: false, 
                    message: 'Invalid operation. Use add, reduce, or adjust' 
                });
        }

        // Emit real-time update if socket.io is available
        const io = req.app.get('io');
        if (io) {
            io.emit('inventory:update', {
                productId: updatedProduct._id,
                sku: updatedProduct.sku,
                stock: updatedProduct.stock,
                isLowStock: updatedProduct.isLowStock,
                isOutOfStock: updatedProduct.isOutOfStock
            });
        }

        res.json({
            success: true,
            message: `Stock ${operation}ed successfully`,
            data: updatedProduct
        });
    } catch (error) {
        console.error('Error updating stock:', error);
        res.status(400).json({ success: false, message: error.message });
    }
};

// GET /api/inventory/low-stock - Get low stock products
export const getLowStockProducts = async (req, res) => {
    try {
        const threshold = parseInt(req.query.threshold) || 5;
        const lowStockItems = await getLowStockItems(threshold);
        
        res.json({
            success: true,
            data: lowStockItems,
            count: lowStockItems.length,
            threshold
        });
    } catch (error) {
        console.error('Error fetching low stock products:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET /api/inventory/out-of-stock - Get out of stock products
export const getOutOfStockProducts = async (req, res) => {
    try {
        const outOfStockItems = await getOutOfStockItems();
        
        res.json({
            success: true,
            data: outOfStockItems,
            count: outOfStockItems.length
        });
    } catch (error) {
        console.error('Error fetching out of stock products:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET /api/inventory/stock-history/:id - Get stock history for a product
export const getStockHistory = async (req, res) => {
    try {
        const { page = 1, limit = 20, type } = req.query;
        
        const product = await productModel.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        let stockHistory = product.stockHistory;
        
        // Filter by type if specified
        if (type) {
            stockHistory = stockHistory.filter(history => history.type === type);
        }

        // Sort by date (most recent first)
        stockHistory.sort((a, b) => new Date(b.date) - new Date(a.date));

        // Paginate
        const startIndex = (page - 1) * limit;
        const endIndex = page * limit;
        const paginatedHistory = stockHistory.slice(startIndex, endIndex);

        res.json({
            success: true,
            data: paginatedHistory,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(stockHistory.length / limit),
                totalItems: stockHistory.length,
                itemsPerPage: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Error fetching stock history:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// POST /api/inventory/bulk-update - Bulk update stock levels
// POST /api/inventory/restock - Nhập hàng vào kho
export const restockProduct = async (req, res) => {
    try {
        console.log('🔄 Restock request received:', req.body);
        const { productId, size, quantity, note = 'Nhập hàng' } = req.body;

        if (!productId || !size || !quantity || quantity <= 0) {
            console.log('❌ Validation failed:', { productId, size, quantity });
            return res.status(400).json({
                success: false,
                message: 'productId, size, và quantity (> 0) là bắt buộc'
            });
        }

        console.log('✅ Validation passed, calling addProductStock...');
        
        // Sử dụng stockManager để thêm kho
        await addProductStock(productId, size, quantity, note);

        console.log('✅ Stock added successfully, fetching updated product...');
        
        // Lấy thông tin sản phẩm sau khi cập nhật
        const updatedProduct = await productModel.findById(productId);

        // Emit realtime update
        const io = req.app.get('io');
        if (io) {
            io.to('admins').emit('stock:updated', {
                type: 'restock',
                productId,
                productName: updatedProduct.name,
                size,
                quantity,
                message: `Đã nhập ${quantity} sản phẩm ${updatedProduct.name} size ${size}`
            });
        }

        res.json({
            success: true,
            message: `Đã nhập ${quantity} sản phẩm size ${size} thành công`,
            product: updatedProduct
        });

    } catch (error) {
        console.error('Error restocking product:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// POST /api/inventory/bulk-restock - Nhập hàng hàng loạt
export const bulkRestock = async (req, res) => {
    try {
        const { items, note = 'Nhập hàng hàng loạt' } = req.body;

        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Danh sách sản phẩm không hợp lệ'
            });
        }

        const results = [];
        const errors = [];

        for (const item of items) {
            try {
                const { productId, size, quantity } = item;
                
                if (!productId || !size || !quantity || quantity <= 0) {
                    errors.push({
                        productId,
                        error: 'productId, size, và quantity (> 0) là bắt buộc'
                    });
                    continue;
                }

                await addProductStock(productId, size, quantity, note);
                
                const product = await productModel.findById(productId);
                results.push({
                    productId,
                    productName: product.name,
                    size,
                    quantity,
                    newStock: product.stockBySize.find(s => s.size === size)?.quantity || 0
                });

            } catch (error) {
                errors.push({
                    productId: item.productId,
                    error: error.message
                });
            }
        }

        // Emit realtime update
        const io = req.app.get('io');
        if (io) {
            io.to('admins').emit('stock:bulk-updated', {
                type: 'bulk-restock',
                successCount: results.length,
                errorCount: errors.length,
                message: `Đã nhập hàng cho ${results.length} sản phẩm`
            });
        }

        res.json({
            success: true,
            message: `Hoàn thành nhập hàng: ${results.length} thành công, ${errors.length} lỗi`,
            results,
            errors
        });

    } catch (error) {
        console.error('Error in bulk restock:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// POST /api/inventory/bulk-update - Bulk update stock levels
export const bulkUpdateStock = async (req, res) => {
    try {
        const { updates, reason, userId } = req.body;
        
        if (!updates || !Array.isArray(updates) || updates.length === 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'Updates array is required' 
            });
        }

        const results = [];
        const errors = [];

        for (const update of updates) {
            try {
                const { productId, quantity, operation = 'adjust' } = update;
                
                const product = await productModel.findById(productId);
                if (!product) {
                    errors.push({ productId, error: 'Product not found' });
                    continue;
                }

                let updatedProduct;
                switch (operation) {
                    case 'add':
                        updatedProduct = await product.addStock(quantity, reason, userId);
                        break;
                    case 'reduce':
                        updatedProduct = await product.reduceStock(quantity, null, reason);
                        break;
                    case 'adjust':
                        updatedProduct = await product.adjustStock(quantity, reason, userId);
                        break;
                    default:
                        errors.push({ productId, error: 'Invalid operation' });
                        continue;
                }

                results.push({
                    productId: updatedProduct._id,
                    sku: updatedProduct.sku,
                    name: updatedProduct.name,
                    oldStock: product.stock,
                    newStock: updatedProduct.stock,
                    operation
                });
            } catch (error) {
                errors.push({ productId: update.productId, error: error.message });
            }
        }

        // Emit real-time updates
        const io = req.app.get('io');
        if (io) {
            io.emit('inventory:bulk-update', { results, errors });
        }

        res.json({
            success: true,
            message: 'Bulk update completed',
            data: {
                successful: results,
                failed: errors,
                totalProcessed: updates.length,
                successCount: results.length,
                errorCount: errors.length
            }
        });
    } catch (error) {
        console.error('Error in bulk update:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET /api/inventory/reports/summary - Get inventory summary report
export const getInventorySummary = async (req, res) => {
    try {
        const [
            totalProducts,
            lowStockProducts,
            outOfStockProducts,
            totalStockValue,
            categoryBreakdown,
            recentMovements
        ] = await Promise.all([
            productModel.countDocuments({ status: 'active' }),
            productModel.countDocuments({ 
                status: 'active',
                $expr: { $lte: ['$stock', '$reorderPoint'] }
            }),
            productModel.countDocuments({ 
                status: 'active',
                stock: { $lte: 0 }
            }),
            productModel.aggregate([
                { $match: { status: 'active' } },
                { $group: { _id: null, total: { $sum: { $multiply: ['$stock', '$price'] } } } }
            ]),
            productModel.aggregate([
                { $match: { status: 'active' } },
                { 
                    $group: { 
                        _id: '$category', 
                        count: { $sum: 1 },
                        totalStock: { $sum: '$stock' },
                        totalValue: { $sum: { $multiply: ['$stock', '$price'] } }
                    }
                },
                { $sort: { count: -1 } }
            ]),
            productModel.aggregate([
                { $unwind: '$stockHistory' },
                { $sort: { 'stockHistory.date': -1 } },
                { $limit: 10 },
                {
                    $lookup: {
                        from: 'users',
                        localField: 'stockHistory.userId',
                        foreignField: '_id',
                        as: 'user'
                    }
                },
                {
                    $project: {
                        productName: '$name',
                        sku: '$sku',
                        type: '$stockHistory.type',
                        quantity: '$stockHistory.quantity',
                        reason: '$stockHistory.reason',
                        date: '$stockHistory.date',
                        userName: { $arrayElemAt: ['$user.name', 0] }
                    }
                }
            ])
        ]);

        res.json({
            success: true,
            data: {
                overview: {
                    totalProducts,
                    lowStockProducts,
                    outOfStockProducts,
                    totalStockValue: totalStockValue[0]?.total || 0,
                    lowStockPercentage: totalProducts > 0 ? ((lowStockProducts / totalProducts) * 100).toFixed(2) : 0
                },
                categoryBreakdown,
                recentMovements
            }
        });
    } catch (error) {
        console.error('Error generating inventory summary:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// POST /api/inventory/reserve - Reserve stock for order
export const reserveStock = async (req, res) => {
    try {
        const { orderId, items } = req.body;
        
        if (!orderId || !items || !Array.isArray(items)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Order ID and items array are required' 
            });
        }

        const reservations = [];
        const errors = [];

        for (const item of items) {
            try {
                const { productId, quantity, size } = item;
                
                const product = await productModel.findById(productId);
                if (!product) {
                    errors.push({ productId, error: 'Product not found' });
                    continue;
                }

                if (product.stock < quantity) {
                    errors.push({ 
                        productId, 
                        error: `Insufficient stock. Available: ${product.stock}, Requested: ${quantity}` 
                    });
                    continue;
                }

                await product.reduceStock(quantity, orderId, 'Reserved for order');
                
                reservations.push({
                    productId,
                    sku: product.sku,
                    name: product.name,
                    quantity,
                    size,
                    reservedStock: quantity
                });
            } catch (error) {
                errors.push({ productId: item.productId, error: error.message });
            }
        }

        res.json({
            success: errors.length === 0,
            message: errors.length === 0 ? 'Stock reserved successfully' : 'Some items could not be reserved',
            data: {
                orderId,
                reservations,
                errors
            }
        });
    } catch (error) {
        console.error('Error reserving stock:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Note: The export statements are already at the top of file as individual exports
