// routes/inventoryRoute.js
import express from 'express';
import {
    getAllInventory,
    getProductInventory,
    updateStock,
    getLowStockProducts,
    getOutOfStockProducts,
    getStockHistory,
    bulkUpdateStock,
    getInventorySummary,
    reserveStock,
    restockProduct,
    bulkRestock
} from '../controllers/inventoryController.js';
import adminAuth from '../middleware/adminAuth.js';
import authUser from '../middleware/auth.js';
import productModel from '../models/productModel.js';

const inventoryRouter = express.Router();

/**
 * @swagger
 * /api/inventory:
 *   get:
 *     summary: Get all products with inventory details (Admin only)
 *     description: Retrieve inventory information for all products with filtering and pagination
 *     tags: [Inventory]
 *     security:
 *       - AdminAuth: []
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
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by product category
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [in_stock, low_stock, out_of_stock]
 *         description: Filter by stock status
 *       - in: query
 *         name: lowStock
 *         schema:
 *           type: boolean
 *         description: Filter products with low stock only
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by product name
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [name, stock, price, createdAt]
 *           default: createdAt
 *         description: Sort field
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort order
 *     responses:
 *       200:
 *         description: Inventory data retrieved successfully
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
 *                   example: "Inventory data retrieved successfully"
 *                 products:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       name:
 *                         type: string
 *                       category:
 *                         type: string
 *                       stock:
 *                         type: number
 *                       stockBySize:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             size:
 *                               type: string
 *                             quantity:
 *                               type: number
 *                       price:
 *                         type: number
 *                       lowStockThreshold:
 *                         type: number
 *                       stockStatus:
 *                         type: string
 *                         enum: [in_stock, low_stock, out_of_stock]
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: number
 *                     page:
 *                       type: number
 *                     pages:
 *                       type: number
 *                     limit:
 *                       type: number
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
inventoryRouter.get('/', adminAuth, getAllInventory);

/**
 * @swagger
 * /api/inventory/low-stock:
 *   get:
 *     summary: Get products with low stock levels (Admin only)
 *     description: Retrieve products that have stock levels below their threshold
 *     tags: [Inventory]
 *     security:
 *       - AdminAuth: []
 *     parameters:
 *       - in: query
 *         name: threshold
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Custom low stock threshold
 *     responses:
 *       200:
 *         description: Low stock products retrieved successfully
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
 *                   example: "Low stock products retrieved successfully"
 *                 products:
 *                   type: array
 *                   items:
 *                     type: object
 *                 total:
 *                   type: number
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
inventoryRouter.get('/low-stock', adminAuth, getLowStockProducts);

/**
 * @swagger
 * /api/inventory/out-of-stock:
 *   get:
 *     summary: Get out of stock products (Admin only)
 *     description: Retrieve products that are completely out of stock
 *     tags: [Inventory]
 *     security:
 *       - AdminAuth: []
 *     responses:
 *       200:
 *         description: Out of stock products retrieved successfully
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
 *                   example: "Out of stock products retrieved successfully"
 *                 products:
 *                   type: array
 *                   items:
 *                     type: object
 *                 total:
 *                   type: number
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
inventoryRouter.get('/out-of-stock', adminAuth, getOutOfStockProducts);

/**
 * @swagger
 * /api/inventory/reports/summary:
 *   get:
 *     summary: Get inventory summary report (Admin only)
 *     description: Retrieve comprehensive inventory statistics and summary
 *     tags: [Inventory]
 *     security:
 *       - AdminAuth: []
 *     responses:
 *       200:
 *         description: Inventory summary retrieved successfully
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
 *                   example: "Inventory summary retrieved successfully"
 *                 summary:
 *                   type: object
 *                   properties:
 *                     totalProducts:
 *                       type: number
 *                     totalStock:
 *                       type: number
 *                     totalValue:
 *                       type: number
 *                     lowStockProducts:
 *                       type: number
 *                     outOfStockProducts:
 *                       type: number
 *                     averageStockLevel:
 *                       type: number
 *                     categoryBreakdown:
 *                       type: object
 *                     recentMovements:
 *                       type: array
 *                       items:
 *                         type: object
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
inventoryRouter.get('/reports/summary', adminAuth, getInventorySummary);

/**
 * @swagger
 * /api/inventory/{id}:
 *   get:
 *     summary: Get single product inventory details (Admin only)
 *     description: Retrieve detailed inventory information for a specific product
 *     tags: [Inventory]
 *     security:
 *       - AdminAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *     responses:
 *       200:
 *         description: Product inventory details retrieved successfully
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
 *                   example: "Product inventory details retrieved successfully"
 *                 product:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     name:
 *                       type: string
 *                     stock:
 *                       type: number
 *                     stockBySize:
 *                       type: array
 *                       items:
 *                         type: object
 *                     reservedStock:
 *                       type: number
 *                     availableStock:
 *                       type: number
 *                     stockValue:
 *                       type: number
 *                     lastRestockDate:
 *                       type: string
 *                       format: date-time
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
inventoryRouter.get('/:id', adminAuth, getProductInventory);

/**
 * @swagger
 * /api/inventory/{id}/stock-history:
 *   get:
 *     summary: Get stock history for a product (Admin only)
 *     description: Retrieve stock movement history for a specific product
 *     tags: [Inventory]
 *     security:
 *       - AdminAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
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
 *           default: 20
 *         description: Number of history records per page
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [add, reduce, adjust, reserve, release]
 *         description: Filter by stock movement type
 *     responses:
 *       200:
 *         description: Stock history retrieved successfully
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
 *                   example: "Stock history retrieved successfully"
 *                 history:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       type:
 *                         type: string
 *                         enum: [add, reduce, adjust, reserve, release]
 *                       quantity:
 *                         type: number
 *                       previousStock:
 *                         type: number
 *                       newStock:
 *                         type: number
 *                       reason:
 *                         type: string
 *                       userId:
 *                         type: string
 *                       orderId:
 *                         type: string
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                 pagination:
 *                   type: object
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
inventoryRouter.get('/:id/stock-history', adminAuth, getStockHistory);

/**
 * @swagger
 * /api/inventory/{id}/stock:
 *   put:
 *     summary: Update product stock (Admin only)
 *     description: Update stock level for a specific product
 *     tags: [Inventory]
 *     security:
 *       - AdminAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - quantity
 *               - operation
 *             properties:
 *               quantity:
 *                 type: number
 *                 description: Quantity to add, reduce, or set
 *               operation:
 *                 type: string
 *                 enum: [add, reduce, adjust]
 *                 description: Type of stock operation
 *               reason:
 *                 type: string
 *                 description: Reason for stock update
 *               userId:
 *                 type: string
 *                 description: ID of user making the update
 *               size:
 *                 type: string
 *                 description: Size variant for stock update (optional)
 *     responses:
 *       200:
 *         description: Stock updated successfully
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
 *                   example: "Stock updated successfully"
 *                 product:
 *                   type: object
 *                 stockHistory:
 *                   type: object
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
inventoryRouter.put('/:id/stock', adminAuth, updateStock);

/**
 * @swagger
 * /api/inventory/bulk-update:
 *   post:
 *     summary: Bulk update stock levels (Admin only)
 *     description: Update stock levels for multiple products at once
 *     tags: [Inventory]
 *     security:
 *       - AdminAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - updates
 *             properties:
 *               updates:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - productId
 *                     - quantity
 *                     - operation
 *                   properties:
 *                     productId:
 *                       type: string
 *                     quantity:
 *                       type: number
 *                     operation:
 *                       type: string
 *                       enum: [add, reduce, adjust]
 *                     size:
 *                       type: string
 *               reason:
 *                 type: string
 *                 description: Reason for bulk update
 *               userId:
 *                 type: string
 *                 description: ID of user making the update
 *     responses:
 *       200:
 *         description: Bulk stock update completed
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
 *                   example: "Bulk stock update completed"
 *                 results:
 *                   type: object
 *                   properties:
 *                     successful:
 *                       type: number
 *                     failed:
 *                       type: number
 *                     errors:
 *                       type: array
 *                       items:
 *                         type: string
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
inventoryRouter.post('/bulk-update', adminAuth, bulkUpdateStock);

/**
 * @swagger
 * /api/inventory/reserve:
 *   post:
 *     summary: Reserve stock for order (Admin only)
 *     description: Reserve stock quantities for a specific order
 *     tags: [Inventory]
 *     security:
 *       - AdminAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - orderId
 *               - items
 *             properties:
 *               orderId:
 *                 type: string
 *                 description: Order ID to reserve stock for
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - productId
 *                     - quantity
 *                   properties:
 *                     productId:
 *                       type: string
 *                     quantity:
 *                       type: number
 *                     size:
 *                       type: string
 *     responses:
 *       200:
 *         description: Stock reserved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
inventoryRouter.post('/reserve', adminAuth, reserveStock);

/**
 * @swagger
 * /api/inventory/restock:
 *   post:
 *     summary: Restock product (Admin only)
 *     description: Add new stock for a product (restock operation)
 *     tags: [Inventory]
 *     security:
 *       - AdminAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *               - quantity
 *             properties:
 *               productId:
 *                 type: string
 *                 description: Product ID to restock
 *               size:
 *                 type: string
 *                 description: Size variant to restock
 *               quantity:
 *                 type: number
 *                 description: Quantity to add to stock
 *               note:
 *                 type: string
 *                 description: Notes for the restock operation
 *               cost:
 *                 type: number
 *                 description: Cost per unit for this restock
 *               supplier:
 *                 type: string
 *                 description: Supplier information
 *     responses:
 *       200:
 *         description: Product restocked successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
inventoryRouter.post('/restock', adminAuth, restockProduct);

/**
 * @swagger
 * /api/inventory/bulk-restock:
 *   post:
 *     summary: Bulk restock products (Admin only)
 *     description: Restock multiple products at once
 *     tags: [Inventory]
 *     security:
 *       - AdminAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - items
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - productId
 *                     - quantity
 *                   properties:
 *                     productId:
 *                       type: string
 *                     size:
 *                       type: string
 *                     quantity:
 *                       type: number
 *                     cost:
 *                       type: number
 *               note:
 *                 type: string
 *                 description: General notes for bulk restock
 *               supplier:
 *                 type: string
 *                 description: Supplier information
 *     responses:
 *       200:
 *         description: Bulk restock completed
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
 *                   example: "Bulk restock completed"
 *                 results:
 *                   type: object
 *                   properties:
 *                     successful:
 *                       type: number
 *                     failed:
 *                       type: number
 *                     errors:
 *                       type: array
 *                       items:
 *                         type: string
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
inventoryRouter.post('/bulk-restock', adminAuth, bulkRestock);

/**
 * @swagger
 * /api/inventory/check-stock:
 *   post:
 *     summary: Check stock availability
 *     description: Check if requested quantities are available in stock before placing an order
 *     tags: [Inventory]
 *     security:
 *       - TokenAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - items
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - _id
 *                     - quantity
 *                   properties:
 *                     _id:
 *                       type: string
 *                       description: Product ID
 *                     name:
 *                       type: string
 *                       description: Product name
 *                     size:
 *                       type: string
 *                       description: Product size
 *                     quantity:
 *                       type: number
 *                       description: Requested quantity
 *     responses:
 *       200:
 *         description: Stock availability checked
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 insufficientItems:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                       size:
 *                         type: string
 *                       requested:
 *                         type: number
 *                       available:
 *                         type: number
 *                       message:
 *                         type: string
 *                 availableItems:
 *                   type: array
 *                   items:
 *                     type: object
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
inventoryRouter.post('/check-stock', authUser, async (req, res) => {
    try {
        const { items } = req.body;
        
        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.json({
                success: false,
                message: 'Không có sản phẩm nào để kiểm tra'
            });
        }

        const insufficientItems = [];
        const availableItems = [];

        for (const item of items) {
            const product = await productModel.findById(item._id);
            
            if (!product) {
                insufficientItems.push({
                    name: item.name,
                    size: item.size,
                    requested: item.quantity,
                    available: 0,
                    message: 'Sản phẩm không tồn tại'
                });
                continue;
            }

            // Kiểm tra tồn kho theo size
            let availableStock = 0;
            
            if (product.stockBySize && product.stockBySize.length > 0) {
                const sizeStock = product.stockBySize.find(s => s.size === item.size);
                availableStock = sizeStock ? sizeStock.quantity : 0;
            } else {
                availableStock = product.stock || 0;
            }

            if (availableStock < item.quantity) {
                insufficientItems.push({
                    name: item.name,
                    size: item.size,
                    requested: item.quantity,
                    available: availableStock,
                    message: `Chỉ còn ${availableStock} sản phẩm size ${item.size}`
                });
            } else {
                availableItems.push({
                    name: item.name,
                    size: item.size,
                    requested: item.quantity,
                    available: availableStock
                });
            }
        }

        if (insufficientItems.length > 0) {
            return res.json({
                success: false,
                message: 'Một số sản phẩm không đủ số lượng trong kho',
                insufficientItems,
                availableItems
            });
        }

        res.json({
            success: true,
            message: 'Tất cả sản phẩm đều có đủ trong kho',
            insufficientItems: [],
            availableItems
        });

    } catch (error) {
        console.error('Error checking stock:', error);
        res.json({
            success: false,
            message: 'Lỗi hệ thống khi kiểm tra kho'
        });
    }
});

export default inventoryRouter;
