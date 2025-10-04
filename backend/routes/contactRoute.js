import express from 'express';
import {
    // Public APIs
    submitMessage,

    // Admin APIs
    getAllMessages,
    getMessageById,
    updateMessageStatus,
    deleteMessage,
    getStats,
    bulkUpdateStatus
} from '../controllers/contactController.js';

import adminAuth from '../middleware/adminAuth.js';

const contactRouter = express.Router();

/**
 * @swagger
 * /api/contact/submit:
 *   post:
 *     summary: Submit contact message
 *     description: Submit a contact message from the website
 *     tags: [Contact]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - subject
 *               - message
 *             properties:
 *               name:
 *                 type: string
 *                 description: Contact person's name
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Contact email
 *               phone:
 *                 type: string
 *                 description: Contact phone (optional)
 *               subject:
 *                 type: string
 *                 enum: [general, support, sales, partnership, other]
 *                 description: Message subject
 *               message:
 *                 type: string
 *                 description: Message content
 *     responses:
 *       200:
 *         description: Message submitted successfully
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
 *                   example: "Cảm ơn bạn đã liên hệ! Chúng tôi sẽ phản hồi trong vòng 24 giờ."
 *                 messageId:
 *                   type: string
 *                   example: "60f1b2b3c4d5e6f7g8h9i0j1"
 */
contactRouter.post('/submit', submitMessage);

/**
 * @swagger
 * /api/contact/messages:
 *   get:
 *     summary: Get all contact messages (Admin)
 *     description: Retrieve all contact messages with filtering and pagination
 *     tags: [Contact Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Number of messages per page
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, in_progress, resolved, closed, all]
 *         description: Filter by status
 *       - in: query
 *         name: subject
 *         schema:
 *           type: string
 *           enum: [general, support, sales, partnership, other, all]
 *         description: Filter by subject
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [low, medium, high, urgent, all]
 *         description: Filter by priority
 */
contactRouter.get('/messages', adminAuth, getAllMessages);

/**
 * @swagger
 * /api/contact/message:
 *   post:
 *     summary: Get contact message by ID (Admin)
 *     description: Retrieve a specific contact message
 *     tags: [Contact Admin]
 *     security:
 *       - bearerAuth: []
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
 *                 description: Message ID
 */
contactRouter.post('/message', adminAuth, getMessageById);

/**
 * @swagger
 * /api/contact/update-status:
 *   post:
 *     summary: Update message status (Admin)
 *     description: Update the status of a contact message
 *     tags: [Contact Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - id
 *               - status
 *             properties:
 *               id:
 *                 type: string
 *                 description: Message ID
 *               status:
 *                 type: string
 *                 enum: [pending, in_progress, resolved, closed]
 *                 description: New status
 *               assignedTo:
 *                 type: string
 *                 description: Admin assigned to handle
 *               adminResponse:
 *                 type: string
 *                 description: Admin response message
 */
contactRouter.post('/update-status', adminAuth, updateMessageStatus);

/**
 * @swagger
 * /api/contact/delete:
 *   post:
 *     summary: Delete contact message (Admin)
 *     description: Delete a contact message
 *     tags: [Contact Admin]
 *     security:
 *       - bearerAuth: []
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
 *                 description: Message ID
 */
contactRouter.post('/delete', adminAuth, deleteMessage);

/**
 * @swagger
 * /api/contact/stats:
 *   get:
 *     summary: Get contact messages stats (Admin)
 *     description: Get statistics of contact messages
 *     tags: [Contact Admin]
 *     security:
 *       - bearerAuth: []
 */
contactRouter.get('/stats', adminAuth, getStats);

/**
 * @swagger
 * /api/contact/bulk-update:
 *   post:
 *     summary: Bulk update message status (Admin)
 *     description: Update status for multiple messages at once
 *     tags: [Contact Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - ids
 *               - status
 *             properties:
 *               ids:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of message IDs
 *               status:
 *                 type: string
 *                 enum: [pending, in_progress, resolved, closed]
 *                 description: New status for all messages
 *               assignedTo:
 *                 type: string
 *                 description: Admin assigned to handle
 */
contactRouter.post('/bulk-update', adminAuth, bulkUpdateStatus);

export default contactRouter;