import express from 'express'
import {
    applyCoupon,
    useCoupon,
    getAvailableCoupons,
    createCoupon,
    getAllCoupons,
    updateCoupon,
    deleteCoupon,
    getCouponStats
} from '../controllers/couponController.js'
import adminAuth from '../middleware/adminAuth.js'
import authUser from '../middleware/auth.js'

const couponRouter = express.Router()

/**
 * @swagger
 * /api/coupon/apply:
 *   post:
 *     summary: Apply coupon to cart
 *     description: Apply a coupon code to calculate discount for cart
 *     tags: [Coupons]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - couponCode
 *               - cartTotal
 *             properties:
 *               couponCode:
 *                 type: string
 *                 description: The coupon code to apply
 *               cartTotal:
 *                 type: number
 *                 description: Total cart amount before discount
 *               userId:
 *                 type: string
 *                 description: User ID (optional for guest users)
 *     responses:
 *       200:
 *         description: Coupon applied successfully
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
 *                   example: "Coupon applied successfully"
 *                 discount:
 *                   type: number
 *                   description: Discount amount
 *                 finalTotal:
 *                   type: number
 *                   description: Total amount after discount
 *                 coupon:
 *                   type: object
 *                   properties:
 *                     code:
 *                       type: string
 *                     discountType:
 *                       type: string
 *                       enum: [percentage, fixed]
 *                     discountValue:
 *                       type: number
 *       400:
 *         description: Invalid coupon or conditions not met
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
couponRouter.post('/apply', applyCoupon)

/**
 * @swagger
 * /api/coupon/available:
 *   get:
 *     summary: Get available coupons
 *     description: Retrieve all currently available and active coupons for public use
 *     tags: [Coupons]
 *     responses:
 *       200:
 *         description: Available coupons retrieved successfully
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
 *                   example: "Available coupons retrieved successfully"
 *                 coupons:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       code:
 *                         type: string
 *                       description:
 *                         type: string
 *                       discountType:
 *                         type: string
 *                         enum: [percentage, fixed]
 *                       discountValue:
 *                         type: number
 *                       minOrderAmount:
 *                         type: number
 *                       maxDiscountAmount:
 *                         type: number
 *                       expiryDate:
 *                         type: string
 *                         format: date-time
 *                       usageLimit:
 *                         type: number
 *                       usedCount:
 *                         type: number
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
couponRouter.get('/available', getAvailableCoupons)

/**
 * @swagger
 * /api/coupon/use:
 *   post:
 *     summary: Use coupon for order
 *     description: Apply and use a coupon when placing an order (authenticated users only)
 *     tags: [Coupons]
 *     security:
 *       - TokenAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - couponCode
 *               - orderId
 *               - orderTotal
 *             properties:
 *               couponCode:
 *                 type: string
 *                 description: The coupon code to use
 *               orderId:
 *                 type: string
 *                 description: The order ID where coupon is being used
 *               orderTotal:
 *                 type: number
 *                 description: Total order amount before discount
 *     responses:
 *       200:
 *         description: Coupon used successfully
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
 *                   example: "Coupon used successfully"
 *                 discountAmount:
 *                   type: number
 *                 finalAmount:
 *                   type: number
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
couponRouter.post('/use', authUser, useCoupon)

/**
 * @swagger
 * /api/coupon/create:
 *   post:
 *     summary: Create new coupon (Admin only)
 *     description: Create a new discount coupon with specified parameters
 *     tags: [Coupons]
 *     security:
 *       - AdminAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - code
 *               - discountType
 *               - discountValue
 *               - expiryDate
 *             properties:
 *               code:
 *                 type: string
 *                 description: Unique coupon code
 *               description:
 *                 type: string
 *                 description: Coupon description
 *               discountType:
 *                 type: string
 *                 enum: [percentage, fixed]
 *                 description: Type of discount
 *               discountValue:
 *                 type: number
 *                 description: Discount value (percentage or fixed amount)
 *               minOrderAmount:
 *                 type: number
 *                 description: Minimum order amount required
 *               maxDiscountAmount:
 *                 type: number
 *                 description: Maximum discount amount (for percentage coupons)
 *               expiryDate:
 *                 type: string
 *                 format: date-time
 *                 description: Coupon expiry date
 *               usageLimit:
 *                 type: number
 *                 description: Maximum number of times coupon can be used
 *               isActive:
 *                 type: boolean
 *                 description: Whether coupon is active
 *     responses:
 *       201:
 *         description: Coupon created successfully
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
 *                   example: "Coupon created successfully"
 *                 coupon:
 *                   type: object
 *                   description: Created coupon object
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
couponRouter.post('/create', adminAuth, createCoupon)

/**
 * @swagger
 * /api/coupon/admin/all:
 *   get:
 *     summary: Get all coupons (Admin only)
 *     description: Retrieve all coupons including inactive ones for admin management
 *     tags: [Coupons]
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
 *         description: Number of coupons per page
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, inactive, expired]
 *         description: Filter by coupon status
 *     responses:
 *       200:
 *         description: All coupons retrieved successfully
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
 *                   example: "All coupons retrieved successfully"
 *                 coupons:
 *                   type: array
 *                   items:
 *                     type: object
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
couponRouter.get('/admin/all', adminAuth, getAllCoupons)

/**
 * @swagger
 * /api/coupon/admin/{couponId}:
 *   put:
 *     summary: Update coupon (Admin only)
 *     description: Update an existing coupon's details
 *     tags: [Coupons]
 *     security:
 *       - AdminAuth: []
 *     parameters:
 *       - in: path
 *         name: couponId
 *         required: true
 *         schema:
 *           type: string
 *         description: The coupon ID to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               code:
 *                 type: string
 *               description:
 *                 type: string
 *               discountType:
 *                 type: string
 *                 enum: [percentage, fixed]
 *               discountValue:
 *                 type: number
 *               minOrderAmount:
 *                 type: number
 *               maxDiscountAmount:
 *                 type: number
 *               expiryDate:
 *                 type: string
 *                 format: date-time
 *               usageLimit:
 *                 type: number
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Coupon updated successfully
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
couponRouter.put('/admin/:couponId', adminAuth, updateCoupon)

/**
 * @swagger
 * /api/coupon/admin/{couponId}:
 *   delete:
 *     summary: Delete coupon (Admin only)
 *     description: Delete a coupon from the system
 *     tags: [Coupons]
 *     security:
 *       - AdminAuth: []
 *     parameters:
 *       - in: path
 *         name: couponId
 *         required: true
 *         schema:
 *           type: string
 *         description: The coupon ID to delete
 *     responses:
 *       200:
 *         description: Coupon deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
couponRouter.delete('/admin/:couponId', adminAuth, deleteCoupon)

/**
 * @swagger
 * /api/coupon/admin/stats:
 *   get:
 *     summary: Get coupon statistics (Admin only)
 *     description: Retrieve statistics and analytics for all coupons
 *     tags: [Coupons]
 *     security:
 *       - AdminAuth: []
 *     parameters:
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [daily, weekly, monthly, yearly]
 *           default: monthly
 *         description: Time period for statistics
 *     responses:
 *       200:
 *         description: Coupon statistics retrieved successfully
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
 *                   example: "Coupon statistics retrieved successfully"
 *                 stats:
 *                   type: object
 *                   properties:
 *                     totalCoupons:
 *                       type: number
 *                     activeCoupons:
 *                       type: number
 *                     expiredCoupons:
 *                       type: number
 *                     totalUsages:
 *                       type: number
 *                     totalDiscountGiven:
 *                       type: number
 *                     mostUsedCoupons:
 *                       type: array
 *                       items:
 *                         type: object
 *                     recentUsages:
 *                       type: array
 *                       items:
 *                         type: object
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
couponRouter.get('/admin/stats', adminAuth, getCouponStats)

export default couponRouter
