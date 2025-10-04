import mongoose from 'mongoose';
import dotenv from 'dotenv';
import reviewModel from '../models/reviewModel.js';
import productModel from '../models/productModel.js';
import userModel from '../models/userModel.js';
import orderModel from '../models/orderModel.js';

// Load environment variables
dotenv.config({ path: '../.env' });

// Connect to database
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Database connected successfully');
    } catch (error) {
        console.error('Database connection error:', error);
        process.exit(1);
    }
};

const createSampleReviews = async () => {
    try {
        console.log('Starting to create sample reviews...');

        // Get some sample users and products
        const users = await userModel.find().limit(3);
        const products = await productModel.find().limit(5);

        if (users.length === 0) {
            console.log('No users found. Please create some users first.');
            return;
        }

        if (products.length === 0) {
            console.log('No products found. Please create some products first.');
            return;
        }

        // Sample review data
        const sampleReviews = [
            {
                rating: 5,
                comment: "Excellent product! Great quality and fast shipping. Highly recommended!",
                verifiedPurchase: true
            },
            {
                rating: 4,
                comment: "Good product but the color was slightly different from the picture. Overall satisfied.",
                verifiedPurchase: true
            },
            {
                rating: 5,
                comment: "Perfect fit! Exactly what I was looking for. Will buy again.",
                verifiedPurchase: false
            },
            {
                rating: 3,
                comment: "Average quality. Not bad but not great either. Price is reasonable.",
                verifiedPurchase: true
            },
            {
                rating: 4,
                comment: "Nice product with good material. Delivery was quick.",
                verifiedPurchase: true
            },
            {
                rating: 5,
                comment: "Amazing! Better than expected. The size chart was accurate.",
                verifiedPurchase: true
            },
            {
                rating: 2,
                comment: "Quality could be better. The material feels cheap for the price.",
                verifiedPurchase: true
            },
            {
                rating: 4,
                comment: "Good value for money. Comfortable and stylish.",
                verifiedPurchase: false
            }
        ];

        let reviewsCreated = 0;

        // Create reviews for different product-user combinations
        for (let i = 0; i < products.length; i++) {
            const product = products[i];
            const reviewsForThisProduct = Math.floor(Math.random() * 3) + 1; // 1-3 reviews per product

            for (let j = 0; j < reviewsForThisProduct && j < users.length; j++) {
                const user = users[j];
                const reviewData = sampleReviews[reviewsCreated % sampleReviews.length];

                // Check if review already exists
                const existingReview = await reviewModel.findOne({
                    productId: product._id,
                    userId: user._id
                });

                if (existingReview) {
                    console.log(`Review already exists for product ${product.name} by user ${user.name}`);
                    continue;
                }

                // Create a sample order if verifiedPurchase is true
                let orderId = null;
                if (reviewData.verifiedPurchase) {
                    const sampleOrder = new orderModel({
                        userId: user._id,
                        items: [{
                            productId: product._id,
                            name: product.name,
                            price: product.price,
                            quantity: 1,
                            size: product.sizes[0] || 'M'
                        }],
                        amount: product.price,
                        address: {
                            firstName: user.name.split(' ')[0],
                            lastName: user.name.split(' ')[1] || '',
                            email: user.email,
                            street: '123 Test Street',
                            city: 'Test City',
                            state: 'Test State',
                            zipcode: '12345',
                            country: 'Test Country',
                            phone: '1234567890'
                        },
                        status: 'Delivered',
                        paymentMethod: 'COD',
                        payment: true,
                        date: Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000 // Random date within last 30 days
                    });

                    const savedOrder = await sampleOrder.save();
                    orderId = savedOrder._id;
                }

                // Create review
                const review = new reviewModel({
                    productId: product._id,
                    userId: user._id,
                    rating: reviewData.rating,
                    comment: reviewData.comment,
                    verifiedPurchase: reviewData.verifiedPurchase,
                    orderId: orderId,
                    status: 'approved'
                });

                await review.save();
                reviewsCreated++;

                console.log(`Created review for product "${product.name}" by user "${user.name}" - ${reviewData.rating} stars`);
            }
        }

        console.log(`Total reviews created: ${reviewsCreated}`);

        // Update product ratings
        console.log('Updating product ratings...');
        for (const product of products) {
            const ratingData = await reviewModel.calculateProductRating(product._id);
            await product.updateRating(ratingData);
            console.log(`Updated rating for "${product.name}": ${ratingData.averageRating} (${ratingData.totalReviews} reviews)`);
        }

        console.log('Sample reviews created successfully!');

    } catch (error) {
        console.error('Error creating sample reviews:', error);
    }
};

const deleteAllReviews = async () => {
    try {
        const result = await reviewModel.deleteMany({});
        console.log(`Deleted ${result.deletedCount} reviews`);

        // Reset product ratings
        await productModel.updateMany({}, {
            averageRating: 0,
            totalReviews: 0,
            ratingBreakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
        });
        console.log('Reset all product ratings');

    } catch (error) {
        console.error('Error deleting reviews:', error);
    }
};

const checkReviews = async () => {
    try {
        const reviews = await reviewModel.find()
            .populate('userId', 'name email')
            .populate('productId', 'name price')
            .sort({ createdAt: -1 });

        console.log(`\nFound ${reviews.length} reviews:`);
        reviews.forEach(review => {
            console.log(`- ${review.userId.name}: ${review.rating}⭐ for "${review.productId.name}"`);
            console.log(`  "${review.comment.substring(0, 50)}..."`);
            console.log(`  Verified: ${review.verifiedPurchase}, Status: ${review.status}\n`);
        });

        // Check product ratings
        const products = await productModel.find({ totalReviews: { $gt: 0 } }, 'name averageRating totalReviews');
        console.log(`\nProduct ratings:`);
        products.forEach(product => {
            console.log(`- ${product.name}: ${product.averageRating}⭐ (${product.totalReviews} reviews)`);
        });

    } catch (error) {
        console.error('Error checking reviews:', error);
    }
};

// Main execution
const main = async () => {
    await connectDB();

    const args = process.argv.slice(2);
    const command = args[0];

    switch (command) {
        case 'create':
            await createSampleReviews();
            break;
        case 'delete':
            await deleteAllReviews();
            break;
        case 'check':
            await checkReviews();
            break;
        default:
            console.log('Usage:');
            console.log('  node createSampleReviews.js create  - Create sample reviews');
            console.log('  node createSampleReviews.js delete  - Delete all reviews');
            console.log('  node createSampleReviews.js check   - Check existing reviews');
    }

    mongoose.connection.close();
};

main().catch(console.error);
