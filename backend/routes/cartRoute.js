import express from 'express';
import { addToCart, updateCart, getUserCart, clearCart } from '../controllers/cartController.js';
import authUser from '../middleware/auth.js';

const cartRouter = express.Router();

/**
 * @swagger
 * /api/cart/get:
 *   post:
 *     summary: Get user cart
 *     tags: [Cart]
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
 *             properties:
 *               userId:
 *                 type: string
 *                 description: User ID
 *     responses:
 *       200:
 *         description: Cart retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 cartData:
 *                   type: object
 *                   description: User cart data with product details
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

cartRouter.post('/get', authUser, getUserCart);

/**
 * @swagger
 * /api/cart/add:
 *   post:
 *     summary: Add product to cart
 *     tags: [Cart]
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
 *               - itemId
 *               - size
 *             properties:
 *               userId:
 *                 type: string
 *                 description: User ID
 *               itemId:
 *                 type: string
 *                 description: Product ID
 *               size:
 *                 type: string
 *                 description: Product size
 *               quantity:
 *                 type: integer
 *                 default: 1
 *                 description: Quantity to add
 *     responses:
 *       200:
 *         description: Product added to cart successfully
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
 *                   example: "Added to cart"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
cartRouter.post('/add', authUser, addToCart);

/**
 * @swagger
 * /api/cart/update:
 *   post:
 *     summary: Update cart item quantity
 *     tags: [Cart]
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
 *               - itemId
 *               - size
 *               - quantity
 *             properties:
 *               userId:
 *                 type: string
 *                 description: User ID
 *               itemId:
 *                 type: string
 *                 description: Product ID
 *               size:
 *                 type: string
 *                 description: Product size
 *               quantity:
 *                 type: integer
 *                 description: New quantity (0 to remove item)
 *     responses:
 *       200:
 *         description: Cart updated successfully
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
 *                   example: "Cart updated"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
cartRouter.post('/update', authUser, updateCart);

/**
 * @swagger
 * /api/cart/clear:
 *   post:
 *     summary: Clear user cart
 *     tags: [Cart]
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
 *             properties:
 *               userId:
 *                 type: string
 *                 description: User ID
 *     responses:
 *       200:
 *         description: Cart cleared successfully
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
 *                   example: "Cart cleared"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
cartRouter.post('/clear', authUser, clearCart);

export default cartRouter;