// Script để sửa lỗi dữ liệu kho hàng
import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Import product model directly without server
const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: Array, required: true },
    category: { type: String, required: true },
    subCategory: { type: String, required: true },
    sizes: { type: Array, required: true },
    bestseller: { type: Boolean, default: false },
    date: { type: Number, required: true },
    stock: { type: Number, required: true, default: 0, min: [0, 'Stock cannot be negative'] },
    stockBySize: [{
        size: { type: String, required: true },
        quantity: { type: Number, required: true, min: 0, default: 0 }
    }],
    minStockLevel: { type: Number, default: 5, min: [0, 'Minimum stock level cannot be negative'] },
    maxStockLevel: { type: Number, default: 1000 },
    reorderPoint: { type: Number, default: 10, min: [0, 'Reorder point cannot be negative'] },
    supplier: {
        name: { type: String },
        contactInfo: { type: String },
        email: { type: String }
    },
    sku: { type: String, unique: true, sparse: true },
    status: { type: String, enum: ['active', 'inactive', 'discontinued', 'out_of_stock'], default: 'active' },
    warehouse: {
        location: { type: String, default: 'Main Warehouse' },
        section: { type: String },
        shelf: { type: String }
    },
    stockHistory: [{
        type: { type: String, enum: ['in', 'out', 'adjustment', 'restock'], required: true },
        quantity: { type: Number, required: true },
        reason: { type: String, required: true },
        date: { type: Date, default: Date.now },
        orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'order' },
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
        notes: { type: String },
        size: { type: String },
        remainingStock: { type: Number }
    }],
    lastStockUpdate: { type: Date, default: Date.now },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'user' }
}, {
    timestamps: true
});

const productModel = mongoose.model('product', productSchema);

dotenv.config();

const fixStockData = async () => {
    try {
        console.log('🔧 Bắt đầu sửa lỗi dữ liệu kho hàng...');
        
        // Kết nối database
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Đã kết nối MongoDB');

        // Lấy tất cả sản phẩm
        const products = await productModel.find({});
        console.log(`📦 Tìm thấy ${products.length} sản phẩm`);

        let fixedCount = 0;
        let errorCount = 0;

        for (const product of products) {
            try {
                let needUpdate = false;
                
                // 1. Kiểm tra và sửa stockBySize
                if (!product.stockBySize || !Array.isArray(product.stockBySize)) {
                    console.log(`🔧 Sửa stockBySize cho sản phẩm: ${product.name}`);
                    product.stockBySize = [];
                    needUpdate = true;
                }

                // 2. Nếu có sizes nhưng không có stockBySize tương ứng
                if (product.sizes && product.sizes.length > 0) {
                    for (const size of product.sizes) {
                        const existingStock = product.stockBySize.find(s => s.size === size);
                        if (!existingStock) {
                            console.log(`🔧 Thêm stockBySize cho ${product.name} - size ${size}`);
                            product.stockBySize.push({
                                size: size,
                                quantity: Math.floor(product.stock / product.sizes.length) || 0
                            });
                            needUpdate = true;
                        }
                    }
                }

                // 3. Kiểm tra và sửa stockBySize có quantity bị undefined/null
                for (const sizeStock of product.stockBySize) {
                    if (sizeStock.quantity === undefined || sizeStock.quantity === null || isNaN(sizeStock.quantity)) {
                        console.log(`🔧 Sửa quantity cho ${product.name} - size ${sizeStock.size}`);
                        sizeStock.quantity = 0;
                        needUpdate = true;
                    }
                }

                // 4. Đảm bảo stock tổng khớp với stockBySize
                const totalStockBySize = product.stockBySize.reduce((sum, item) => sum + (item.quantity || 0), 0);
                if (product.stock !== totalStockBySize) {
                    console.log(`🔧 Đồng bộ stock cho ${product.name}: ${product.stock} -> ${totalStockBySize}`);
                    product.stock = totalStockBySize;
                    needUpdate = true;
                }

                // 5. Đảm bảo các trường cần thiết tồn tại
                if (!product.minStockLevel) {
                    product.minStockLevel = 5;
                    needUpdate = true;
                }
                if (!product.reorderPoint) {
                    product.reorderPoint = 10;
                    needUpdate = true;
                }
                if (!product.status) {
                    product.status = 'active';
                    needUpdate = true;
                }
                if (!product.stockHistory) {
                    product.stockHistory = [];
                    needUpdate = true;
                }

                // Lưu sản phẩm nếu có thay đổi
                if (needUpdate) {
                    await product.save();
                    fixedCount++;
                    console.log(`✅ Đã sửa sản phẩm: ${product.name}`);
                }

            } catch (error) {
                console.error(`❌ Lỗi khi sửa sản phẩm ${product.name}:`, error.message);
                errorCount++;
            }
        }

        console.log('\n📊 Kết quả:');
        console.log(`✅ Đã sửa: ${fixedCount} sản phẩm`);
        console.log(`❌ Lỗi: ${errorCount} sản phẩm`);
        console.log(`📦 Tổng: ${products.length} sản phẩm`);

        // Đóng kết nối
        await mongoose.connection.close();
        console.log('✅ Đã đóng kết nối database');
        
    } catch (error) {
        console.error('❌ Lỗi:', error);
        process.exit(1);
    }
};

// Chạy script
fixStockData();
