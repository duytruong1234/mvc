import express from 'express';
import { listProducts, addProduct, removeProduct, singleProduct, getSaleProducts } from '../controllers/productController.js';
import upload from '../middleware/multer.js';
import adminAuth from '../middleware/adminAuth.js';

const productRouter = express.Router();

/**
 * @swagger
 * /api/product/add:
 *   post:
 *     summary: Add a new product (Admin only)
 *     tags: [Products]
 *     security:
 *       - AdminAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *               - price
 *               - category
 *             properties:
 *               name:
 *                 type: string
 *                 description: Product name
 *               description:
 *                 type: string
 *                 description: Product description
 *               price:
 *                 type: number
 *                 description: Product price
 *               originalPrice:
 *                 type: number
 *                 description: Original price before discount
 *               salePrice:
 *                 type: number
 *                 description: Sale price
 *               discountPercentage:
 *                 type: number
 *                 description: Discount percentage
 *               category:
 *                 type: string
 *                 description: Product category
 *               subCategory:
 *                 type: string
 *                 description: Product subcategory
 *               sizes:
 *                 type: string
 *                 description: Available sizes (comma-separated)
 *               bestseller:
 *                 type: boolean
 *                 description: Is bestseller product
 *               isOnSale:
 *                 type: boolean
 *                 description: Is product on sale
 *               stock:
 *                 type: number
 *                 description: Available stock quantity
 *               image1:
 *                 type: string
 *                 format: binary
 *                 description: Product image 1
 *               image2:
 *                 type: string
 *                 format: binary
 *                 description: Product image 2
 *               image3:
 *                 type: string
 *                 format: binary
 *                 description: Product image 3
 *               image4:
 *                 type: string
 *                 format: binary
 *                 description: Product image 4
 *     responses:
 *       200:
 *         description: Product added successfully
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
 *                   example: "Product added successfully"
 *                 product:
 *                   $ref: '#/components/schemas/Product'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

// Route test upload đơn giản - mặc định an toàn
productRouter.post('/test-upload', upload.any(), (req, res) => {
    try {
        console.log('Files received:', req.files ? req.files.length : 0);
        
        res.json({ 
            success: true,
            message: "Upload test successful",
            filesCount: req.files ? req.files.length : 0,
            body: req.body
        });
    } catch (error) {
        console.log('Upload error:', error);
        res.json({ 
            success: false, 
            message: error.message 
        });
    }
});

// Try with any() to accept all files
productRouter.post('/add', adminAuth, upload.any(), addProduct);

/**
 * @swagger
 * /api/product/remove:
 *   post:
 *     summary: Remove a product (Admin only)
 *     tags: [Products]
 *     security:
 *       - AdminAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - id
 *             properties:
 *               id:
 *                 type: string
 *                 description: Product ID to remove
 *     responses:
 *       200:
 *         description: Product removed successfully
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
 *                   example: "Product removed successfully"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
productRouter.post('/remove', adminAuth, removeProduct);

/**
 * @swagger
 * /api/product/single:
 *   post:
 *     summary: Get a single product by ID
 *     tags: [Products]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *             properties:
 *               productId:
 *                 type: string
 *                 description: Product ID
 *     responses:
 *       200:
 *         description: Product retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 product:
 *                   $ref: '#/components/schemas/Product'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
productRouter.post('/single', singleProduct);

/**
 * @swagger
 * /api/product/list:
 *   get:
 *     summary: Get all products
 *     tags: [Products]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category
 *       - in: query
 *         name: subCategory
 *         schema:
 *           type: string
 *         description: Filter by subcategory
 *       - in: query
 *         name: bestseller
 *         schema:
 *           type: boolean
 *         description: Filter bestseller products
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of products per page
 *     responses:
 *       200:
 *         description: Products retrieved successfully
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
 *                   items:
 *                     $ref: '#/components/schemas/Product'
 *                 totalProducts:
 *                   type: integer
 *                   description: Total number of products
 *                 totalPages:
 *                   type: integer
 *                   description: Total number of pages
 *                 currentPage:
 *                   type: integer
 *                   description: Current page number
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
productRouter.get('/list', listProducts);

/**
 * @swagger
 * /api/product/sale:
 *   get:
 *     summary: Get products on sale
 *     tags: [Products]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of products per page
 *     responses:
 *       200:
 *         description: Sale products retrieved successfully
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
 *                   items:
 *                     $ref: '#/components/schemas/Product'
 *                 totalProducts:
 *                   type: integer
 *                   description: Total number of sale products
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
productRouter.get('/sale', getSaleProducts);

export default productRouter;
