// Test trực tiếp function checkAndReduceStock
import mongoose from 'mongoose';
import { checkAndReduceStock } from '../utils/stockManager.js';
import dotenv from 'dotenv';

dotenv.config();

const testDirectStockCheck = async () => {
    try {
        console.log('🔧 Connecting to database...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Test case 1: Valid stock check
        console.log('\n🧪 Test 1: Valid stock check');
        const testItems1 = [
            {
                _id: "68aa99de3f8a70c1f6a27930", // Áo Ba Lỗ (ID thực)
                name: "Áo Ba Lỗ",
                size: "S",
                quantity: 5
            }
        ];

        const result1 = await checkAndReduceStock(testItems1);
        console.log('Result 1:', result1);

        // Test case 2: Invalid product ID
        console.log('\n🧪 Test 2: Invalid product ID');
        const testItems2 = [
            {
                _id: "000000000000000000000000", // Invalid ID
                name: "Invalid Product",
                size: "M",
                quantity: 1
            }
        ];

        const result2 = await checkAndReduceStock(testItems2);
        console.log('Result 2:', result2);

        // Test case 3: Insufficient stock
        console.log('\n🧪 Test 3: Insufficient stock');
        const testItems3 = [
            {
                _id: "68aa99de3f8a70c1f6a27930", // Áo Ba Lỗ (ID thực)
                name: "Áo Ba Lỗ",
                size: "S",
                quantity: 1000 // Quá nhiều
            }
        ];

        const result3 = await checkAndReduceStock(testItems3);
        console.log('Result 3:', result3);

        await mongoose.connection.close();
        console.log('✅ Test completed');

    } catch (error) {
        console.error('❌ Test failed:', error);
        console.error('Stack:', error.stack);
    }
};

testDirectStockCheck();
