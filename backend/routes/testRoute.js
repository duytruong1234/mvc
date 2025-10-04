// Test endpoint để kiểm tra lỗi stock
import express from 'express';
import { checkAndReduceStock } from '../utils/stockManager.js';

const testRouter = express.Router();

/**
 * @swagger
 * /api/test/test-stock-check:
 *   post:
 *     summary: Test stock check functionality
 *     description: Test the stock checking and reduction functionality with predefined test items
 *     tags: [Testing]
 *     responses:
 *       200:
 *         description: Stock check test completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Test completed"
 *                 testItems:
 *                   type: array
 *                   description: Test items used for stock checking
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         description: Product ID
 *                       name:
 *                         type: string
 *                         description: Product name
 *                       size:
 *                         type: string
 *                         description: Product size
 *                       quantity:
 *                         type: number
 *                         description: Quantity to check
 *                 stockCheckResult:
 *                   type: object
 *                   description: Result from stock check operation
 *       500:
 *         description: Test failed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Test failed"
 *                 error:
 *                   type: string
 *                   example: "Insufficient stock for product Áo Ba Lỗ"
 */
// Test stock check endpoint
testRouter.post('/test-stock-check', async (req, res) => {
    try {
        console.log('🧪 TEST: Stock check requested');
        
        // Test items - sử dụng sản phẩm từ database
        const testItems = [
            {
                _id: "68b6f06d6f4695989d8a0403", // ID của "Áo Ba Lỗ"
                name: "Áo Ba Lỗ", 
                size: "M",
                quantity: 50 // Số lượng lớn để test lỗi
            },
            {
                _id: "68b6e5c4baa3b81ed3632e29", // ID của "manacuma"
                name: "manacuma",
                size: "S", 
                quantity: 10 // Số lượng có thể test được
            }
        ];

        console.log('🧪 Testing stock check with items:', testItems);

        const result = await checkAndReduceStock(testItems);
        
        console.log('🧪 Stock check result:', result);

        res.json({
            success: true,
            message: 'Test completed',
            testItems,
            stockCheckResult: result
        });

    } catch (error) {
        console.error('🧪 Test error:', error);
        res.status(500).json({
            success: false,
            message: 'Test failed',
            error: error.message
        });
    }
});

// Test endpoint để lấy thông tin sản phẩm
/**
 * @swagger
 * /api/test/products-info:
 *   get:
 *     summary: Get products information for testing
 *     description: Retrieve basic product information including stock levels for testing purposes
 *     tags: [Testing]
 *     responses:
 *       200:
 *         description: Products information retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 products:
 *                   type: array
 *                   description: List of products with stock information
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         description: Product ID
 *                       name:
 *                         type: string
 *                         description: Product name
 *                       stock:
 *                         type: number
 *                         description: Total stock quantity
 *                       stockBySize:
 *                         type: object
 *                         description: Stock quantity by size
 *                         additionalProperties:
 *                           type: number
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Database connection error"
 */
testRouter.get('/products-info', async (req, res) => {
    try {
        const productModel = (await import('../models/productModel.js')).default;
        const products = await productModel.find({}).select('_id name stock stockBySize');
        
        res.json({
            success: true,
            products: products.map(p => ({
                _id: p._id,
                name: p.name,
                stock: p.stock,
                stockBySize: p.stockBySize
            }))
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

export default testRouter;
