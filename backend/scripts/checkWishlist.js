import mongoose from 'mongoose';
import connectDB from '../config/mongodb.js';
import wishlistModel from '../models/wishlistModel.js';

const checkWishlist = async () => {
    try {
        await connectDB();
        
        console.log('🔍 Checking wishlist data...');
        
        const wishlists = await wishlistModel.find().populate('products.productId');
        
        console.log(`📊 Found ${wishlists.length} wishlists`);
        
        wishlists.forEach((wishlist, index) => {
            console.log(`\n📋 Wishlist ${index + 1}:`);
            console.log(`   User ID: ${wishlist.userId}`);
            console.log(`   Products: ${wishlist.products.length}`);
            
            wishlist.products.forEach((item, i) => {
                console.log(`   Product ${i + 1}:`, {
                    productId: item.productId?._id,
                    name: item.productId?.name,
                    addedAt: item.addedAt
                });
            });
        });
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
};

checkWishlist();
