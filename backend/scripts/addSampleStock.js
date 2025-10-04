// Script để thêm dữ liệu stock mẫu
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

const addSampleStock = async () => {
    try {
        console.log('🔄 Thêm dữ liệu stock mẫu...');
        
        // Kết nối database
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Đã kết nối MongoDB');

        // Lấy tất cả sản phẩm
        const products = await productModel.find({});
        console.log(`📦 Tìm thấy ${products.length} sản phẩm`);

        if (products.length === 0) {
            console.log('❌ Không có sản phẩm nào trong database');
            return;
        }

        let updatedCount = 0;

        for (const product of products) {
            try {
                let needUpdate = false;
                
                // Đảm bảo có stockBySize cho tất cả sizes
                if (product.sizes && product.sizes.length > 0) {
                    for (const size of product.sizes) {
                        const existingStock = product.stockBySize.find(s => s.size === size);
                        if (!existingStock) {
                            // Thêm stock mẫu cho size này
                            const sampleQuantity = Math.floor(Math.random() * 20) + 5; // 5-24 items
                            product.stockBySize.push({
                                size: size,
                                quantity: sampleQuantity
                            });
                            console.log(`➕ Thêm stock cho ${product.name} - size ${size}: ${sampleQuantity}`);
                            needUpdate = true;
                        } else if (existingStock.quantity === 0) {
                            // Thêm stock cho những size đang hết hàng
                            const sampleQuantity = Math.floor(Math.random() * 15) + 3; // 3-17 items
                            existingStock.quantity = sampleQuantity;
                            console.log(`🔄 Cập nhật stock cho ${product.name} - size ${size}: ${sampleQuantity}`);
                            needUpdate = true;
                        }
                    }
                }

                // Cập nhật stock tổng
                const totalStock = product.stockBySize.reduce((sum, item) => sum + (item.quantity || 0), 0);
                if (product.stock !== totalStock) {
                    product.stock = totalStock;
                    needUpdate = true;
                }

                // Thêm stock history entry
                if (needUpdate) {
                    if (!product.stockHistory) product.stockHistory = [];
                    product.stockHistory.push({
                        type: 'restock',
                        quantity: totalStock,
                        reason: 'Thêm stock mẫu cho testing',
                        date: new Date(),
                        remainingStock: totalStock
                    });
                    
                    await product.save();
                    updatedCount++;
                    console.log(`✅ Đã cập nhật ${product.name} - Total stock: ${totalStock}`);
                }

            } catch (error) {
                console.error(`❌ Lỗi khi cập nhật ${product.name}:`, error.message);
            }
        }

        console.log('\n📊 Kết quả:');
        console.log(`✅ Đã cập nhật: ${updatedCount} sản phẩm`);
        console.log(`📦 Tổng: ${products.length} sản phẩm`);

        // Hiển thị thông tin stock hiện tại
        console.log('\n📈 Thông tin stock hiện tại:');
        const updatedProducts = await productModel.find({});
        for (const product of updatedProducts) {
            console.log(`${product.name}:`);
            console.log(`  - Total stock: ${product.stock}`);
            console.log(`  - Stock by size: ${JSON.stringify(product.stockBySize)}`);
        }

        // Đóng kết nối
        await mongoose.connection.close();
        console.log('\n✅ Đã đóng kết nối database');
        
    } catch (error) {
        console.error('❌ Lỗi:', error);
        process.exit(1);
    }
};

// Chạy script
addSampleStock();
