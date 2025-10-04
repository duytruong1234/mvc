import express from 'express';

import { placeOrder, allOrders, userOrders, updateStatus, verifyPayment, placeOrderStripe, cancelOrder, trackOrder, updateOrderStatusByShipper } from '../controllers/orderController.js';
import adminAuth from '../middleware/adminAuth.js';
import authUser from '../middleware/auth.js';
// ⬇️ MỚI
import { getOrderStats } from '../controllers/orderStatsController.js';

const orderRouter = express.Router();

/**
 * @swagger
 * /api/order/stripe:
 *   post:
 *     summary: Place order with Stripe payment
 *     tags: [Orders, Payments]
 *     security:
 *       - TokenAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - items
 *               - amount
 *               - address
 *             properties:
 *               userId:
 *                 type: string
 *                 description: User ID
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                       description: Product ID
 *                     name:
 *                       type: string
 *                       description: Product name
 *                     price:
 *                       type: number
 *                       description: Product price
 *                     quantity:
 *                       type: number
 *                       description: Quantity
 *                     size:
 *                       type: string
 *                       description: Product size
 *                     image:
 *                       type: string
 *                       description: Product image URL
 *               amount:
 *                 type: number
 *                 description: Total order amount
 *               address:
 *                 type: object
 *                 properties:
 *                   firstName:
 *                     type: string
 *                   lastName:
 *                     type: string
 *                   email:
 *                     type: string
 *                   street:
 *                     type: string
 *                   city:
 *                     type: string
 *                   state:
 *                     type: string
 *                   zipcode:
 *                     type: string
 *                   country:
 *                     type: string
 *                   phone:
 *                     type: string
 *               couponCode:
 *                 type: string
 *                 description: Coupon code for discount
 *     responses:
 *       200:
 *         description: Stripe payment session created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 session_url:
 *                   type: string
 *                   description: Stripe checkout session URL
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

// Stripe payment
orderRouter.post('/stripe', authUser, placeOrderStripe);

/**
 * @swagger
 * /api/order/list:
 *   post:
 *     summary: Get all orders (Admin only)
 *     tags: [Orders]
 *     security:
 *       - AdminAuth: []
 *     responses:
 *       200:
 *         description: Orders retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 orders:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Order'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

// Admin Features
orderRouter.post('/list', adminAuth, allOrders);

/**
 * @swagger
 * /api/order/status:
 *   post:
 *     summary: Update order status (Admin only)
 *     tags: [Orders]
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
 *               - status
 *             properties:
 *               orderId:
 *                 type: string
 *                 description: Order ID
 *               status:
 *                 type: string
 *                 enum: ['Order Placed', 'Packing', 'Shipped', 'Out for delivery', 'Delivered', 'Cancelled']
 *                 description: New order status
 *     responses:
 *       200:
 *         description: Order status updated successfully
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
 *                   example: "Status updated"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
orderRouter.post('/status', adminAuth, updateStatus);
orderRouter.post('/cancel', adminAuth, cancelOrder);
// ⬇️ MỚI: thống kê cho dashboard
orderRouter.get('/stats', adminAuth, getOrderStats);

// Payment Features - unified endpoint for all payment methods
orderRouter.post('/place', authUser, placeOrder);

// User Feature
orderRouter.post('/userorders', authUser, userOrders);

// Payment verification
orderRouter.post('/verify', authUser, verifyPayment);

// Order tracking for customers
orderRouter.get('/:orderId/track', authUser, trackOrder);

export default orderRouter;
