// utils/stockManager.js
import productModel from '../models/productModel.js';

/**
 * Kiểm tra và trừ kho khi đặt hàng
 * @param {Array} items - Danh sách sản phẩm trong đơn hàng
 * @returns {Object} - {success: boolean, message: string, insufficientItems: Array}
 */
export const checkAndReduceStock = async (items) => {
    const insufficientItems = [];
    const stockUpdates = [];

    try {
        // Kiểm tra tồn kho cho từng sản phẩm
        for (const item of items) {
            console.log(`🔍 Checking stock for item:`, {
                _id: item._id,
                name: item.name,
                size: item.size,
                quantity: item.quantity
            });

            const product = await productModel.findById(item._id);
            
            if (!product) {
                console.log(`❌ Product not found: ${item._id}`);
                insufficientItems.push({
                    name: item.name,
                    size: item.size,
                    requested: item.quantity,
                    available: 0,
                    message: 'Sản phẩm không tồn tại'
                });
                continue;
            }

            console.log(`📦 Product found:`, {
                name: product.name,
                stock: product.stock,
                stockBySize: product.stockBySize
            });

            // Kiểm tra tồn kho theo size
            let availableStock = 0;
            
            if (product.stockBySize && Array.isArray(product.stockBySize) && product.stockBySize.length > 0) {
                const sizeStock = product.stockBySize.find(s => s.size === item.size);
                availableStock = sizeStock ? (sizeStock.quantity || 0) : 0;
                console.log(`📏 Size stock found:`, {
                    size: item.size,
                    sizeStock: sizeStock,
                    availableStock: availableStock
                });
            } else {
                // Nếu không có stockBySize, sử dụng stock tổng (cho backward compatibility)
                availableStock = product.stock || 0;
                console.log(`📦 Using total stock:`, availableStock);
            }

            if (availableStock < item.quantity) {
                console.log(`❌ Insufficient stock:`, {
                    requested: item.quantity,
                    available: availableStock
                });
                insufficientItems.push({
                    name: item.name,
                    size: item.size,
                    requested: item.quantity,
                    available: availableStock,
                    message: `Chỉ còn ${availableStock} sản phẩm size ${item.size}`
                });
            } else {
                // Chuẩn bị cập nhật stock
                console.log(`✅ Stock sufficient, preparing update`);
                stockUpdates.push({
                    productId: item._id,
                    size: item.size,
                    quantity: item.quantity,
                    product: product
                });
            }
        }

        // Nếu có sản phẩm không đủ hàng, return lỗi
        if (insufficientItems.length > 0) {
            console.log(`❌ Stock check failed - insufficient items:`, insufficientItems);
            return {
                success: false,
                message: 'Một số sản phẩm không đủ số lượng trong kho',
                insufficientItems
            };
        }

        // Thực hiện trừ kho
        console.log(`🔄 Processing stock updates:`, stockUpdates.length);
        for (const update of stockUpdates) {
            await reduceProductStock(update.productId, update.size, update.quantity);
        }

        console.log(`✅ Stock reduction completed successfully`);
        return {
            success: true,
            message: 'Trừ kho thành công',
            insufficientItems: []
        };

    } catch (error) {
        console.error('❌ Error in checkAndReduceStock:', error);
        console.error('Error stack:', error.stack);
        return {
            success: false,
            message: 'Lỗi hệ thống khi kiểm tra kho',
            insufficientItems: []
        };
    }
};

/**
 * Trừ kho sản phẩm
 * @param {String} productId - ID sản phẩm
 * @param {String} size - Size sản phẩm
 * @param {Number} quantity - Số lượng cần trừ
 */
export const reduceProductStock = async (productId, size, quantity) => {
    try {
        console.log(`🔄 Reducing stock for product ${productId}, size ${size}, quantity ${quantity}`);
        
        const product = await productModel.findById(productId);
        if (!product) {
            console.error(`❌ Product not found: ${productId}`);
            throw new Error('Sản phẩm không tồn tại');
        }

        // Khởi tạo stockBySize nếu chưa có
        if (!product.stockBySize || !Array.isArray(product.stockBySize)) {
            console.log(`🔧 Initializing stockBySize for product ${product.name}`);
            product.stockBySize = [];
        }

        // Cập nhật stockBySize
        const sizeStockIndex = product.stockBySize.findIndex(s => s.size === size);
        if (sizeStockIndex !== -1) {
            const currentQuantity = product.stockBySize[sizeStockIndex].quantity || 0;
            const newQuantity = Math.max(0, currentQuantity - quantity);
            
            console.log(`📏 Updating size ${size}: ${currentQuantity} -> ${newQuantity}`);
            product.stockBySize[sizeStockIndex].quantity = newQuantity;
        } else {
            // Nếu size chưa tồn tại, kiểm tra stock tổng
            console.log(`⚠️ Size ${size} not found in stockBySize, using total stock`);
            const totalStock = product.stock || 0;
            if (totalStock >= quantity) {
                product.stockBySize.push({
                    size: size,
                    quantity: Math.max(0, totalStock - quantity)
                });
                console.log(`➕ Added new size ${size} with quantity ${Math.max(0, totalStock - quantity)}`);
            } else {
                console.error(`❌ Insufficient total stock: ${totalStock} < ${quantity}`);
                throw new Error(`Không đủ hàng size ${size}`);
            }
        }

        // Cập nhật tổng stock
        const totalStock = product.stockBySize.reduce((sum, item) => sum + (item.quantity || 0), 0);
        const oldStock = product.stock;
        product.stock = totalStock;
        
        console.log(`📦 Updated total stock: ${oldStock} -> ${totalStock}`);

        // Thêm vào lịch sử stock
        if (!product.stockHistory) product.stockHistory = [];
        product.stockHistory.push({
            type: 'out',
            quantity: -quantity,
            size: size,
            date: new Date(),
            reason: `Bán hàng - Size ${size}`,
            remainingStock: product.stockBySize.find(s => s.size === size)?.quantity || 0
        });

        await product.save();
        
        console.log(`✅ Successfully reduced ${quantity} items of ${product.name} size ${size}`);
        return true;
    } catch (error) {
        console.error('❌ Error reducing stock:', error);
        throw error;
    }
};

/**
 * Hoàn lại kho khi hủy đơn hàng
 * @param {Array} items - Danh sách sản phẩm cần hoàn lại
 */
export const restoreStock = async (items) => {
    try {
        for (const item of items) {
            await addProductStock(item._id, item.size, item.quantity, 'Hoàn hàng từ đơn hủy');
        }
        return { success: true, message: 'Hoàn kho thành công' };
    } catch (error) {
        console.error('Error restoring stock:', error);
        return { success: false, message: 'Lỗi khi hoàn kho' };
    }
};

/**
 * Thêm kho sản phẩm (nhập hàng, hoàn hàng)
 * @param {String} productId - ID sản phẩm
 * @param {String} size - Size sản phẩm
 * @param {Number} quantity - Số lượng cần thêm
 * @param {String} note - Ghi chú
 */
export const addProductStock = async (productId, size, quantity, note = 'Nhập hàng') => {
    try {
        const product = await productModel.findById(productId);
        if (!product) throw new Error('Sản phẩm không tồn tại');

        // Tìm hoặc tạo mới stockBySize cho size này
        let sizeStockIndex = product.stockBySize.findIndex(s => s.size === size);
        
        if (sizeStockIndex === -1) {
            // Tạo mới nếu chưa có
            product.stockBySize.push({ size: size, quantity: quantity });
            sizeStockIndex = product.stockBySize.length - 1;
        } else {
            // Cộng thêm vào số lượng hiện tại
            product.stockBySize[sizeStockIndex].quantity += quantity;
        }

        // Cập nhật tổng stock
        const totalStock = product.stockBySize.reduce((sum, item) => sum + item.quantity, 0);
        product.stock = totalStock;

        // Thêm vào lịch sử stock
        if (!product.stockHistory) product.stockHistory = [];
        product.stockHistory.push({
            type: 'restock',
            quantity: quantity,
            size: size,
            date: new Date(),
            reason: note,
            remainingStock: product.stockBySize[sizeStockIndex].quantity
        });

        await product.save();
        
        console.log(`✅ Đã thêm ${quantity} sản phẩm ${product.name} size ${size}`);
        return true;
    } catch (error) {
        console.error('Error adding stock:', error);
        throw error;
    }
};

/**
 * Kiểm tra sản phẩm tồn kho thấp
 * @param {Number} threshold - Ngưỡng cảnh báo (mặc định 5)
 */
export const getLowStockProducts = async (threshold = 5) => {
    try {
        const products = await productModel.find({
            $or: [
                { stock: { $lte: threshold, $gt: 0 } },
                { 'stockBySize.quantity': { $lte: threshold, $gt: 0 } }
            ]
        }).select('name stock stockBySize minStockLevel reorderPoint');

        const lowStockItems = [];

        products.forEach(product => {
            // Kiểm tra tổng stock
            if (product.stock <= threshold && product.stock > 0) {
                lowStockItems.push({
                    productId: product._id,
                    name: product.name,
                    type: 'total',
                    currentStock: product.stock,
                    threshold: threshold,
                    message: `Tổng tồn kho còn ${product.stock} sản phẩm`
                });
            }

            // Kiểm tra stock theo size
            product.stockBySize?.forEach(sizeStock => {
                if (sizeStock.quantity <= threshold && sizeStock.quantity > 0) {
                    lowStockItems.push({
                        productId: product._id,
                        name: product.name,
                        type: 'size',
                        size: sizeStock.size,
                        currentStock: sizeStock.quantity,
                        threshold: threshold,
                        message: `Size ${sizeStock.size} còn ${sizeStock.quantity} sản phẩm`
                    });
                }
            });
        });

        return lowStockItems;
    } catch (error) {
        console.error('Error getting low stock products:', error);
        return [];
    }
};

/**
 * Lấy sản phẩm hết hàng
 */
export const getOutOfStockProducts = async () => {
    try {
        const products = await productModel.find({
            $or: [
                { stock: 0 },
                { 'stockBySize.quantity': 0 }
            ]
        }).select('name stock stockBySize');

        const outOfStockItems = [];

        products.forEach(product => {
            if (product.stock === 0) {
                outOfStockItems.push({
                    productId: product._id,
                    name: product.name,
                    type: 'total',
                    message: 'Sản phẩm đã hết hàng'
                });
            }

            product.stockBySize?.forEach(sizeStock => {
                if (sizeStock.quantity === 0) {
                    outOfStockItems.push({
                        productId: product._id,
                        name: product.name,
                        type: 'size',
                        size: sizeStock.size,
                        message: `Size ${sizeStock.size} đã hết hàng`
                    });
                }
            });
        });

        return outOfStockItems;
    } catch (error) {
        console.error('Error getting out of stock products:', error);
        return [];
    }
};
