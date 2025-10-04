import express from 'express';
import {
    // Functions from shipperController for admin management
    createShipperAccount,
    getAllShippers,
    updateShipperAccount,
    deleteShipperAccount,
    assignOrderToShipper,
    getShipperDeliveryHistory
} from '../controllers/shipperController.js';

import orderModel from '../models/orderModel.js';
import shipperModel from '../models/shipperModel.js';

import adminAuth from '../middleware/adminAuth.js';

const shipperManagementRouter = express.Router();

// ========== ROUTES CHO ADMIN QUẢN LÝ SHIPPER ==========

/**
 * @swagger
 * /api/shipper-management/create:
 *   post:
 *     summary: Create new shipper account (Admin only)
 *     description: Create a new shipper account with login credentials
 *     tags: [Shipping]
 *     security:
 *       - AdminAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - phone
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 description: Shipper full name
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Shipper email address
 *               phone:
 *                 type: string
 *                 description: Shipper phone number
 *               password:
 *                 type: string
 *                 description: Login password
 *               vehicleType:
 *                 type: string
 *                 description: Vehicle type used for delivery
 *               licensePlate:
 *                 type: string
 *                 description: Vehicle license plate
 *               area:
 *                 type: string
 *                 description: Assigned delivery area
 *     responses:
 *       201:
 *         description: Shipper account created successfully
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
 *                   example: "Shipper account created successfully"
 *                 shipper:
 *                   $ref: '#/components/schemas/Shipper'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       409:
 *         description: Email already exists
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
shipperManagementRouter.post('/create', adminAuth, createShipperAccount);

/**
 * @swagger
 * /api/shipper-management/list:
 *   get:
 *     summary: Get all shippers (Admin only)
 *     description: Retrieve list of all shippers with their statistics and current status
 *     tags: [Shipping]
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
 *         description: Number of shippers per page
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [available, busy, offline, all]
 *           default: all
 *         description: Filter by shipper status
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by name, email, or phone
 *     responses:
 *       200:
 *         description: Shippers list retrieved successfully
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
 *                   example: "Shippers list retrieved successfully"
 *                 shippers:
 *                   type: array
 *                   items:
 *                     allOf:
 *                       - $ref: '#/components/schemas/Shipper'
 *                       - type: object
 *                         properties:
 *                           totalDeliveries:
 *                             type: number
 *                             description: Total deliveries completed
 *                           successRate:
 *                             type: number
 *                             format: float
 *                             description: Delivery success rate percentage
 *                           averageRating:
 *                             type: number
 *                             format: float
 *                             description: Average customer rating
 *                           currentOrder:
 *                             type: string
 *                             description: Current assigned order ID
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
shipperManagementRouter.get('/list', adminAuth, getAllShippers);

/**
 * @swagger
 * /api/shipper-management/update/{shipperId}:
 *   put:
 *     summary: Update shipper account (Admin only)
 *     description: Update shipper account information and settings
 *     tags: [Shipping]
 *     security:
 *       - AdminAuth: []
 *     parameters:
 *       - in: path
 *         name: shipperId
 *         required: true
 *         schema:
 *           type: string
 *         description: The shipper ID to update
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
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Shipper email address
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
 *               status:
 *                 type: string
 *                 enum: [available, busy, offline]
 *                 description: Shipper status
 *               isActive:
 *                 type: boolean
 *                 description: Account active status
 *     responses:
 *       200:
 *         description: Shipper account updated successfully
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
 *                   example: "Shipper account updated successfully"
 *                 shipper:
 *                   $ref: '#/components/schemas/Shipper'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
shipperManagementRouter.put('/update/:shipperId', adminAuth, updateShipperAccount);

/**
 * @swagger
 * /api/shipper-management/delete/{shipperId}:
 *   delete:
 *     summary: Delete shipper account (Admin only)
 *     description: Delete a shipper account from the system
 *     tags: [Shipping]
 *     security:
 *       - AdminAuth: []
 *     parameters:
 *       - in: path
 *         name: shipperId
 *         required: true
 *         schema:
 *           type: string
 *         description: The shipper ID to delete
 *     responses:
 *       200:
 *         description: Shipper account deleted successfully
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
 *                   example: "Shipper account deleted successfully"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       409:
 *         description: Cannot delete shipper with active orders
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
shipperManagementRouter.delete('/delete/:shipperId', adminAuth, deleteShipperAccount);

/**
 * @swagger
 * /api/shipper-management/assign-order:
 *   post:
 *     summary: Assign order to shipper (Admin only)
 *     description: Assign a delivery order to a specific shipper
 *     tags: [Shipping]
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
 *               - shipperId
 *             properties:
 *               orderId:
 *                 type: string
 *                 description: The order ID to assign
 *               shipperId:
 *                 type: string
 *                 description: The shipper ID to assign the order to
 *               priority:
 *                 type: string
 *                 enum: [normal, high, urgent]
 *                 default: normal
 *                 description: Delivery priority
 *               notes:
 *                 type: string
 *                 description: Special delivery instructions
 *     responses:
 *       200:
 *         description: Order assigned to shipper successfully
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
 *                   example: "Order assigned to shipper successfully"
 *                 assignment:
 *                   type: object
 *                   properties:
 *                     orderId:
 *                       type: string
 *                     shipperId:
 *                       type: string
 *                     assignedAt:
 *                       type: string
 *                       format: date-time
 *                     priority:
 *                       type: string
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         description: Order or shipper not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       409:
 *         description: Order already assigned or shipper not available
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
shipperManagementRouter.post('/assign-order', adminAuth, assignOrderToShipper);

/**
 * @swagger
 * /api/shipper-management/unassign-order:
 *   post:
 *     summary: Unassign order from shipper (Admin only)
 *     description: Remove order assignment from a shipper and reset order status
 *     tags: [Shipping]
 *     security:
 *       - AdminAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - shipperId
 *               - orderId
 *             properties:
 *               shipperId:
 *                 type: string
 *                 description: The shipper ID
 *               orderId:
 *                 type: string
 *                 description: The order ID to unassign
 *               reason:
 *                 type: string
 *                 description: Reason for unassignment
 *     responses:
 *       200:
 *         description: Order unassigned successfully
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
 *                   example: "Order unassigned successfully"
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
shipperManagementRouter.post('/unassign-order', adminAuth, async (req, res) => {
    try {
        const { shipperId, orderId, reason } = req.body;

        if (!shipperId || !orderId) {
            return res.json({ success: false, message: "Thiếu thông tin shipperId hoặc orderId" });
        }

        // Tìm shipper
        const shipper = await shipperModel.findById(shipperId);
        if (!shipper) {
            return res.json({ success: false, message: "Không tìm thấy shipper" });
        }

        // Tìm đơn hàng
        const order = await orderModel.findById(orderId);
        if (!order) {
            return res.json({ success: false, message: "Không tìm thấy đơn hàng" });
        }

        // Kiểm tra đơn hàng có phải của shipper này không
        if (!order.assignedShipper || order.assignedShipper.toString() !== shipperId) {
            return res.json({ success: false, message: "Đơn hàng không được gán cho shipper này" });
        }

        // Hủy phân công
        order.assignedShipper = null;
        order.status = 'Order Placed'; // Reset về trạng thái ban đầu
        await order.save();

        // Cập nhật trạng thái shipper
        shipper.status = 'rảnh';
        shipper.currentOrder = null;
        await shipper.save();

        res.json({
            success: true,
            message: "Đã hủy phân công đơn hàng thành công"
        });

    } catch (error) {
        console.error('Error unassigning order:', error);
        res.json({ success: false, message: "Lỗi server: " + error.message });
    }
});

/**
 * @swagger
 * /api/shipper-management/statistics:
 *   get:
 *     summary: Get shipper statistics (Admin only)
 *     description: Retrieve overall statistics for shipper management
 *     tags: [Shipping]
 *     security:
 *       - AdminAuth: []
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
 *                     totalShippers:
 *                       type: number
 *                       description: Total number of shippers
 *                       example: 25
 *                     availableShippers:
 *                       type: number
 *                       description: Number of available shippers
 *                       example: 18
 *                     busyShippers:
 *                       type: number
 *                       description: Number of busy shippers
 *                       example: 7
 *                     utilizationRate:
 *                       type: number
 *                       description: Shipper utilization rate percentage
 *                       example: 28
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
shipperManagementRouter.get('/statistics', adminAuth, async (req, res) => {
    try {
        const totalShippers = await shipperModel.countDocuments();
        const availableShippers = await shipperModel.countDocuments({ status: 'rảnh' });
        const busyShippers = await shipperModel.countDocuments({ status: 'đang giao' });
        const utilizationRate = totalShippers > 0 ? Math.round((busyShippers / totalShippers) * 100) : 0;
        
        res.json({
            success: true,
            stats: {
                totalShippers,
                availableShippers,
                busyShippers,
                utilizationRate
            }
        });
    } catch (error) {
        console.error('Error getting statistics:', error);
        res.json({ success: false, message: 'Lỗi khi lấy thống kê' });
    }
});

shipperManagementRouter.get('/available', adminAuth, async (req, res) => {
    try {
        const availableShippers = await shipperModel.find({ status: 'rảnh' })
            .select('name phone email status')
            .sort({ name: 1 });
        
        res.json({
            success: true,
            shippers: availableShippers
        });
    } catch (error) {
        console.error('Error getting available shippers:', error);
        res.json({ success: false, message: 'Lỗi khi lấy danh sách shipper rảnh' });
    }
});

shipperManagementRouter.get('/history/:shipperId', adminAuth, getShipperDeliveryHistory); // Lấy lịch sử giao hàng của shipper

/**
 * @swagger
 * /api/shipper-management/history/{shipperId}:
 *   get:
 *     summary: Get shipper delivery history (Admin only)
 *     description: Retrieve delivery history and performance metrics for a specific shipper
 *     tags: [Shipping]
 *     security:
 *       - AdminAuth: []
 *     parameters:
 *       - in: path
 *         name: shipperId
 *         required: true
 *         schema:
 *           type: string
 *         description: The shipper ID to get delivery history for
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
 *         description: Number of deliveries per page
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [all, delivered, cancelled, in-transit]
 *           default: all
 *         description: Filter by delivery status
 *     responses:
 *       200:
 *         description: Shipper delivery history retrieved successfully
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
 *                   example: "Shipper delivery history retrieved successfully"
 *                 history:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       orderId:
 *                         type: string
 *                         description: Order ID
 *                       orderDate:
 *                         type: string
 *                         format: date-time
 *                         description: Order creation date
 *                       deliveryDate:
 *                         type: string
 *                         format: date-time
 *                         description: Delivery completion date
 *                       status:
 *                         type: string
 *                         description: Delivery status
 *                       customerName:
 *                         type: string
 *                         description: Customer name
 *                       deliveryAddress:
 *                         type: string
 *                         description: Delivery address
 *                       totalAmount:
 *                         type: number
 *                         format: float
 *                         description: Order total amount
 *                       rating:
 *                         type: number
 *                         format: float
 *                         description: Customer rating for delivery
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
 *                 performance:
 *                   type: object
 *                   properties:
 *                     totalDeliveries:
 *                       type: number
 *                       description: Total deliveries completed
 *                     successRate:
 *                       type: number
 *                       format: float
 *                       description: Delivery success rate percentage
 *                     averageRating:
 *                       type: number
 *                       format: float
 *                       description: Average customer rating
 *                     averageDeliveryTime:
 *                       type: number
 *                       description: Average delivery time in hours
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

export default shipperManagementRouter;
