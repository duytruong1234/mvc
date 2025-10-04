import mongoose from 'mongoose';
import reviewModel from '../models/reviewModel.js';
import productModel from '../models/productModel.js';
import dotenv from 'dotenv';

dotenv.config({ path: '../.env' });

async function checkReviewsAndUpdateRating() {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
    
    // Tìm tất cả reviews
    const reviews = await reviewModel.find({});
    console.log('Total reviews:', reviews.length);
    
    reviews.forEach((review, index) => {
        console.log(`Review ${index + 1}:`, {
            productId: review.productId,
            userId: review.userId, 
            rating: review.rating,
            comment: review.comment,
            status: review.status
        });
    });
    
    // Tìm sản phẩm manacuma
    const product = await productModel.findOne({ name: 'manacuma' });
    if (product) {
        console.log('Product manacuma current rating:', {
            averageRating: product.averageRating,
            totalReviews: product.totalReviews,
            ratingBreakdown: product.ratingBreakdown
        });
        
        // Tính lại rating cho sản phẩm này
        const ratingData = await reviewModel.calculateProductRating(product._id);
        console.log('Calculated rating data:', ratingData);
        
        // Cập nhật vào sản phẩm
        await productModel.findByIdAndUpdate(product._id, {
            averageRating: ratingData.averageRating,
            totalReviews: ratingData.totalReviews,
            ratingBreakdown: ratingData.ratingBreakdown
        });
        
        // Kiểm tra lại
        const updatedProduct = await productModel.findById(product._id);
        console.log('Updated product rating:', {
            averageRating: updatedProduct.averageRating,
            totalReviews: updatedProduct.totalReviews,
            ratingBreakdown: updatedProduct.ratingBreakdown
        });
    }
    
    process.exit(0);
}

checkReviewsAndUpdateRating().catch(console.error);
