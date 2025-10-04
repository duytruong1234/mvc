import express from 'express'
import {
    checkPaymentStatus
} from '../controllers/paymentController.js'

const paymentRouter = express.Router()

/**
 * @swagger
 * /api/payment/status/{orderId}:
 *   get:
 *     summary: Check payment status
 *     description: Check the payment status of a specific order
 *     tags: [Payments]
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *         description: The order ID to check payment status
 *     responses:
 *       200:
 *         description: Payment status retrieved successfully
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
 *                   example: "Payment status retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     orderId:
 *                       type: string
 *                     paymentStatus:
 *                       type: string
 *                       enum: [pending, completed, failed, cancelled]
 *                     paymentMethod:
 *                       type: string
 *                       enum: [COD, Stripe]
 *                     amount:
 *                       type: number
 *                     transactionId:
 *                       type: string
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
paymentRouter.get('/status/:orderId', checkPaymentStatus)

export default paymentRouter