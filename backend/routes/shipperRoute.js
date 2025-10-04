import express from 'express';
import {
    shipperLogin,
    getCurrentOrder,
    updateOrderStatusByShipper,
    getMyDeliveryHistory,
    getMyStats,
    getAssignedOrders,
    getShipperDashboard,
    updateShipperProfile
} from '../controllers/shipperController.js';
import { updateOrderStatusByShipper as updateOrderTracking } from '../controllers/orderController.js';
import shipperAuth from '../middleware/shipperAuth.js';

const shipperRouter = express.Router();

// ========== ROUTES CHO SHIPPER APP/MOBILE ==========
// Các API này dành cho ứng dụng shipper sử dụng

/**
 * @swagger
 * /api/shipper/login:
 *   post:
 *     summary: Shipper login
 *     description: Authenticate shipper and get access token
 *     tags: [Shipping]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Shipper email address
 *               password:
 *                 type: string
 *                 description: Shipper password
 *     responses:
 *       200:
 *         description: Login successful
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
 *                   example: "Login successful"
 *                 token:
 *                   type: string
 *                   description: JWT access token
 *                 shipper:
 *                   $ref: '#/components/schemas/Shipper'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         description: Invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
shipperRouter.post('/login', shipperLogin);

/**
 * @swagger
 * /api/shipper/dashboard:
 *   get:
 *     summary: Get shipper dashboard data
 *     description: Retrieve dashboard statistics and summary for the authenticated shipper
 *     tags: [Shipping]
 *     security:
 *       - ShipperAuth: []
 *     responses:
 *       200:
 *         description: Dashboard data retrieved successfully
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
 *                   example: "Dashboard data retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalOrders:
 *                       type: number
 *                     completedOrders:
 *                       type: number
 *                     pendingOrders:
 *                       type: number
 *                     totalEarnings:
 *                       type: number
 *                     todayOrders:
 *                       type: number
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
shipperRouter.get('/dashboard', shipperAuth, getShipperDashboard);

/**
 * @swagger
 * /api/shipper/profile:
 *   put:
 *     summary: Update shipper profile
 *     description: Update the authenticated shipper's profile information
 *     tags: [Shipping]
 *     security:
 *       - ShipperAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: Shipper full name
 *               phone:
 *                 type: string
 *                 description: Shipper phone number
 *               vehicleType:
 *                 type: string
 *                 description: Vehicle type used for delivery
 *               licensePlate:
 *                 type: string
 *                 description: Vehicle license plate
 *               area:
 *                 type: string
 *                 description: Assigned delivery area
 *               currentLocation:
 *                 type: object
 *                 properties:
 *                   latitude:
 *                     type: number
 *                   longitude:
 *                     type: number
 *                   address:
 *                     type: string
 *     responses:
 *       200:
 *         description: Profile updated successfully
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
 *                   example: "Profile updated successfully"
 *                 shipper:
 *                   $ref: '#/components/schemas/Shipper'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
shipperRouter.put('/profile', shipperAuth, updateShipperProfile);

/**
 * @swagger
 * /api/shipper/orders:
 *   get:
 *     summary: Get assigned orders
 *     description: Retrieve all orders assigned to the authenticated shipper
 *     tags: [Shipping]
 *     security:
 *       - ShipperAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [Packing, Shipped, 'Out for delivery', Delivered]
 *         description: Filter orders by status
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
 *         description: Number of orders per page
 *     responses:
 *       200:
 *         description: Assigned orders retrieved successfully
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
 *                   example: "Assigned orders retrieved successfully"
 *                 orders:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Order'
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
shipperRouter.get('/orders', shipperAuth, getAssignedOrders);

/**
 * @swagger
 * /api/shipper/current-order/{shipperId}:
 *   get:
 *     summary: Get current order
 *     description: Retrieve the current active order for a specific shipper
 *     tags: [Shipping]
 *     security:
 *       - ShipperAuth: []
 *     parameters:
 *       - in: path
 *         name: shipperId
 *         required: true
 *         schema:
 *           type: string
 *         description: The shipper ID
 *     responses:
 *       200:
 *         description: Current order retrieved successfully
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
 *                   example: "Current order retrieved successfully"
 *                 order:
 *                   $ref: '#/components/schemas/Order'
 *       404:
 *         description: No current order found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
shipperRouter.get('/current-order/:shipperId', shipperAuth, getCurrentOrder);

/**
 * @swagger
 * /api/shipper/update-order-status:
 *   put:
 *     summary: Update order status
 *     description: Update the status of an order by the assigned shipper
 *     tags: [Shipping]
 *     security:
 *       - ShipperAuth: []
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
 *                 description: The order ID to update
 *               status:
 *                 type: string
 *                 enum: [Packing, Shipped, 'Out for delivery', Delivered]
 *                 description: New status for the order
 *               location:
 *                 type: string
 *                 description: Current location description
 *               notes:
 *                 type: string
 *                 description: Additional notes for the status update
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
 *                   example: "Order status updated successfully"
 *                 order:
 *                   $ref: '#/components/schemas/Order'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
shipperRouter.put('/update-order-status', shipperAuth, updateOrderStatusByShipper);

/**
 * @swagger
 * /api/shipper/update-status:
 *   post:
 *     summary: Update order status (alias)
 *     description: Alternative endpoint to update the status of an order by the assigned shipper
 *     tags: [Shipping]
 *     security:
 *       - ShipperAuth: []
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
 *                 description: The order ID to update
 *               status:
 *                 type: string
 *                 enum: [Packing, Shipped, 'Out for delivery', Delivered]
 *                 description: New status for the order
 *               location:
 *                 type: string
 *                 description: Current location description
 *               notes:
 *                 type: string
 *                 description: Additional notes for the status update
 *     responses:
 *       200:
 *         description: Order status updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
shipperRouter.post('/update-status', shipperAuth, updateOrderStatusByShipper);

/**
 * @swagger
 * /api/shipper/orders/{orderId}/update-status:
 *   post:
 *     summary: Update order status with tracking
 *     description: Update order status and tracking information including location data
 *     tags: [Shipping]
 *     security:
 *       - ShipperAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *         description: The order ID to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [Packing, Shipped, 'Out for delivery', Delivered]
 *                 description: New status for the order
 *               location:
 *                 type: string
 *                 description: Current location description
 *               coordinates:
 *                 type: object
 *                 properties:
 *                   latitude:
 *                     type: number
 *                   longitude:
 *                     type: number
 *               description:
 *                 type: string
 *                 description: Status update description
 *     responses:
 *       200:
 *         description: Order status and tracking updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
shipperRouter.post('/orders/:orderId/update-status', shipperAuth, updateOrderTracking);

/**
 * @swagger
 * /api/shipper/my-history/{shipperId}:
 *   get:
 *     summary: Get delivery history
 *     description: Retrieve the delivery history for a specific shipper
 *     tags: [Shipping]
 *     security:
 *       - ShipperAuth: []
 *     parameters:
 *       - in: path
 *         name: shipperId
 *         required: true
 *         schema:
 *           type: string
 *         description: The shipper ID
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
 *         description: Number of orders per page
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for filtering history
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for filtering history
 *     responses:
 *       200:
 *         description: Delivery history retrieved successfully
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
 *                   example: "Delivery history retrieved successfully"
 *                 history:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Order'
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
shipperRouter.get('/my-history/:shipperId', shipperAuth, getMyDeliveryHistory);

/**
 * @swagger
 * /api/shipper/my-stats/{shipperId}:
 *   get:
 *     summary: Get shipper statistics
 *     description: Retrieve personal statistics and performance metrics for a specific shipper
 *     tags: [Shipping]
 *     security:
 *       - ShipperAuth: []
 *     parameters:
 *       - in: path
 *         name: shipperId
 *         required: true
 *         schema:
 *           type: string
 *         description: The shipper ID
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [daily, weekly, monthly, yearly]
 *           default: monthly
 *         description: Time period for statistics
 *     responses:
 *       200:
 *         description: Shipper statistics retrieved successfully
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
 *                   example: "Shipper statistics retrieved successfully"
 *                 stats:
 *                   type: object
 *                   properties:
 *                     totalDeliveries:
 *                       type: number
 *                     successfulDeliveries:
 *                       type: number
 *                     failedDeliveries:
 *                       type: number
 *                     successRate:
 *                       type: number
 *                       format: float
 *                       description: Success rate in percentage
 *                     averageDeliveryTime:
 *                       type: number
 *                       description: Average delivery time in hours
 *                     totalEarnings:
 *                       type: number
 *                     rating:
 *                       type: number
 *                       format: float
 *                       description: Average rating from customers
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
shipperRouter.get('/my-stats/:shipperId', shipperAuth, getMyStats);

export default shipperRouter;
