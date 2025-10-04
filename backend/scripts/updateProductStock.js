// Script để cập nhật các sản phẩm cũ với stockBySize
import mongoose from 'mongoose';
import productModel from '../models/productModel.js';
import dotenv from 'dotenv';

dotenv.config();

const updateProductsWithStockBySize = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        const products = await productModel.find({});
        console.log(`Found ${products.length} products to update`);

        for (const product of products) {
            // Nếu chưa có stockBySize hoặc stockBySize rỗng, tạo mặc định
            if (!product.stockBySize || product.stockBySize.length === 0) {
                console.log(`Updating product: ${product.name}`);
                
                // Tạo stockBySize từ sizes array với stock mặc định
                const stockBySize = product.sizes.map(size => ({
                    size: size,
                    quantity: Math.max(product.stock || 50, 50) // Ít nhất 50 cho mỗi size
                }));

                product.stockBySize = stockBySize;
                
                // Cập nhật total stock
                const totalStock = stockBySize.reduce((sum, item) => sum + item.quantity, 0);
                product.stock = totalStock;

                await product.save();
                console.log(`✅ Updated ${product.name} with stockBySize:`, stockBySize.map(s => `${s.size}:${s.quantity}`).join(', '));
            } else {
                console.log(`⏭️ ${product.name} already has stockBySize:`, product.stockBySize.map(s => `${s.size}:${s.quantity}`).join(', '));
            }
        }

        console.log('✅ All products updated successfully');
        await mongoose.connection.close();
        console.log('Database connection closed');
        
    } catch (error) {
        console.error('❌ Error updating products:', error);
        process.exit(1);
    }
};

// Chỉ chạy script khi được gọi trực tiếp
if (import.meta.url === `file://${process.argv[1]}`) {
    updateProductsWithStockBySize();
}

export default updateProductsWithStockBySize;
