// Script kiểm tra sản phẩm và stock
import mongoose from 'mongoose';
import productModel from '../models/productModel.js';
import dotenv from 'dotenv';

dotenv.config();

const checkProducts = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        const products = await productModel.find({}).limit(5);
        console.log(`Found ${products.length} products`);

        products.forEach((product, index) => {
            console.log(`\n=== Product ${index + 1}: ${product.name} ===`);
            console.log(`ID: ${product._id}`);
            console.log(`Sizes: ${JSON.stringify(product.sizes)}`);
            console.log(`Stock: ${product.stock}`);
            console.log(`StockBySize: ${JSON.stringify(product.stockBySize)}`);
            console.log(`Date created: ${new Date(product.date)}`);
        });

        await mongoose.connection.close();
        console.log('\nDatabase connection closed');
        
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
};

checkProducts();
