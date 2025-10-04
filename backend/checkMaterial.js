import mongoose from 'mongoose';
import productModel from './models/productModel.js';

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/ecommerce');

async function checkMaterials() {
    try {
        const products = await productModel.find({}).limit(5);
        console.log('Found products:', products.length);
        
        products.forEach((product, index) => {
            console.log(`\n--- Product ${index + 1} ---`);
            console.log('Name:', product.name);
            console.log('Material:', product.material);
            console.log('Material type:', typeof product.material);
            console.log('Protection Type:', product.protectionType);
            console.log('Safety Level:', product.safetyLevel);
        });
        
    } catch (error) {
        console.error('Error:', error);
    } finally {
        mongoose.disconnect();
    }
}

checkMaterials();