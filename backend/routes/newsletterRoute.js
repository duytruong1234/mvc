import express from 'express';
import {
    // Public APIs
    subscribe,
    unsubscribe,
    updatePreferences,
    checkStatus,
    
    // Admin APIs
    getAllSubscribers,
    getStats,
    bulkOperation
} from '../controllers/newsletterController.js';

import adminAuth from '../middleware/adminAuth.js';

const newsletterRouter = express.Router();

/**
 * @swagger
 * /api/newsletter/subscribe:
 *   post:
 *     summary: Subscribe to newsletter
 *     description: Subscribe an email address to the newsletter
 *     tags: [Newsletter]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email address to subscribe
 *               name:
 *                 type: string
 *                 description: Subscriber name (optional)
 *               preferences:
 *                 type: object
 *                 properties:
 *                   promotions:
 *                     type: boolean
 *                     default: true
 *                   newProducts:
 *                     type: boolean
 *                     default: true
 *                   weeklyDigest:
 *                     type: boolean
 *                     default: false
 *                 description: Email preferences
 *     responses:
 *       200:
 *         description: Successfully subscribed to newsletter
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
 *                   example: "Successfully subscribed to newsletter"
 *                 subscriber:
 *                   type: object
 *                   properties:
 *                     email:
 *                       type: string
 *                     isActive:
 *                       type: boolean
 *                     subscribedAt:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Email already subscribed or validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
newsletterRouter.post('/subscribe', subscribe);

/**
 * @swagger
 * /api/newsletter/unsubscribe:
 *   post:
 *     summary: Unsubscribe from newsletter
 *     description: Unsubscribe an email address from the newsletter
 *     tags: [Newsletter]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email address to unsubscribe
 *               reason:
 *                 type: string
 *                 description: Reason for unsubscribing (optional)
 *     responses:
 *       200:
 *         description: Successfully unsubscribed from newsletter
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
 *                   example: "Successfully unsubscribed from newsletter"
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         description: Email not found in subscription list
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
newsletterRouter.post('/unsubscribe', unsubscribe);

/**
 * @swagger
 * /api/newsletter/preferences:
 *   put:
 *     summary: Update newsletter preferences
 *     description: Update email preferences for a subscriber
 *     tags: [Newsletter]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email address of the subscriber
 *               preferences:
 *                 type: object
 *                 required: true
 *                 properties:
 *                   promotions:
 *                     type: boolean
 *                     description: Receive promotional emails
 *                   newProducts:
 *                     type: boolean
 *                     description: Receive new product announcements
 *                   weeklyDigest:
 *                     type: boolean
 *                     description: Receive weekly digest emails
 *               frequency:
 *                 type: string
 *                 enum: [daily, weekly, monthly]
 *                 description: Email frequency preference
 *     responses:
 *       200:
 *         description: Preferences updated successfully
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
 *                   example: "Newsletter preferences updated successfully"
 *                 preferences:
 *                   type: object
 *                   description: Updated preferences
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
newsletterRouter.put('/preferences', updatePreferences);

/**
 * @swagger
 * /api/newsletter/status/{email}:
 *   get:
 *     summary: Check subscription status
 *     description: Check if an email address is subscribed to the newsletter
 *     tags: [Newsletter]
 *     parameters:
 *       - in: path
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *           format: email
 *         description: Email address to check
 *     responses:
 *       200:
 *         description: Subscription status retrieved successfully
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
 *                   example: "Subscription status retrieved successfully"
 *                 isSubscribed:
 *                   type: boolean
 *                   description: Whether the email is subscribed
 *                 subscribedAt:
 *                   type: string
 *                   format: date-time
 *                   description: Subscription date (if subscribed)
 *                 preferences:
 *                   type: object
 *                   description: Current preferences (if subscribed)
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
newsletterRouter.get('/status/:email', checkStatus);

/**
 * @swagger
 * /api/newsletter/admin/subscribers:
 *   get:
 *     summary: Get all subscribers (Admin only)
 *     description: Retrieve all newsletter subscribers for admin management
 *     tags: [Newsletter]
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
 *         description: Number of subscribers per page
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, inactive, all]
 *           default: all
 *         description: Filter by subscription status
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by email or name
 *     responses:
 *       200:
 *         description: Subscribers retrieved successfully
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
 *                   example: "Subscribers retrieved successfully"
 *                 subscribers:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       email:
 *                         type: string
 *                       name:
 *                         type: string
 *                       isActive:
 *                         type: boolean
 *                       preferences:
 *                         type: object
 *                       subscribedAt:
 *                         type: string
 *                         format: date-time
 *                       lastEmailSent:
 *                         type: string
 *                         format: date-time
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
newsletterRouter.get('/admin/subscribers', adminAuth, getAllSubscribers);

/**
 * @swagger
 * /api/newsletter/admin/stats:
 *   get:
 *     summary: Get newsletter statistics (Admin only)
 *     description: Retrieve newsletter subscription and engagement statistics
 *     tags: [Newsletter]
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
 *         description: Newsletter statistics retrieved successfully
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
 *                   example: "Newsletter statistics retrieved successfully"
 *                 stats:
 *                   type: object
 *                   properties:
 *                     totalSubscribers:
 *                       type: number
 *                       description: Total number of subscribers
 *                     activeSubscribers:
 *                       type: number
 *                       description: Number of active subscribers
 *                     newSubscribers:
 *                       type: number
 *                       description: New subscribers in the period
 *                     unsubscribed:
 *                       type: number
 *                       description: Number of unsubscriptions in the period
 *                     emailsSent:
 *                       type: number
 *                       description: Total emails sent in the period
 *                     openRate:
 *                       type: number
 *                       format: float
 *                       description: Email open rate percentage
 *                     clickRate:
 *                       type: number
 *                       format: float
 *                       description: Email click rate percentage
 *                     subscriptionTrend:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           date:
 *                             type: string
 *                             format: date
 *                           subscribers:
 *                             type: number
 *                       description: Subscription trend data
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
newsletterRouter.get('/admin/stats', adminAuth, getStats);

/**
 * @swagger
 * /api/newsletter/admin/bulk:
 *   post:
 *     summary: Bulk operations on subscribers (Admin only)
 *     description: Perform bulk operations like import, export, or send emails to multiple subscribers
 *     tags: [Newsletter]
 *     security:
 *       - AdminAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - operation
 *             properties:
 *               operation:
 *                 type: string
 *                 enum: [import, export, sendEmail, activate, deactivate, delete]
 *                 description: Bulk operation type
 *               emails:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: email
 *                 description: List of email addresses for the operation
 *               emailContent:
 *                 type: object
 *                 properties:
 *                   subject:
 *                     type: string
 *                   content:
 *                     type: string
 *                   template:
 *                     type: string
 *                 description: Email content for sendEmail operation
 *               importData:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     email:
 *                       type: string
 *                       format: email
 *                     name:
 *                       type: string
 *                     preferences:
 *                       type: object
 *                 description: Data for import operation
 *     responses:
 *       200:
 *         description: Bulk operation completed successfully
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
 *                   example: "Bulk operation completed successfully"
 *                 results:
 *                   type: object
 *                   properties:
 *                     processed:
 *                       type: number
 *                       description: Number of items processed
 *                     successful:
 *                       type: number
 *                       description: Number of successful operations
 *                     failed:
 *                       type: number
 *                       description: Number of failed operations
 *                     errors:
 *                       type: array
 *                       items:
 *                         type: string
 *                       description: List of error messages
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
newsletterRouter.post('/admin/bulk', adminAuth, bulkOperation);

export default newsletterRouter;
