import express from 'express'
import {
  sendMessage,
  getConversation,
  createSession,
  getConversations,
  adminSendMessage,
  updateConversationStatus
} from '../controllers/chatbotController.js'
import adminAuth from '../middleware/adminAuth.js'
import authUser from '../middleware/auth.js'

const chatbotRouter = express.Router()

/**
 * @swagger
 * /api/chatbot/session:
 *   post:
 *     summary: Create new chat session
 *     description: Create a new chat session for customer support
 *     tags: [Chatbot]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *                 description: User ID (optional for guest users)
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Contact email (optional)
 *               initialMessage:
 *                 type: string
 *                 description: Initial message to start the conversation
 *     responses:
 *       200:
 *         description: Chat session created successfully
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
 *                   example: "Chat session created successfully"
 *                 sessionId:
 *                   type: string
 *                   description: Unique session ID for the chat
 *                 conversation:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     sessionId:
 *                       type: string
 *                     userId:
 *                       type: string
 *                     status:
 *                       type: string
 *                       enum: [active, closed, waiting]
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
chatbotRouter.post('/session', createSession)

/**
 * @swagger
 * /api/chatbot/message:
 *   post:
 *     summary: Send message in chat
 *     description: Send a message in an existing chat session
 *     tags: [Chatbot]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - sessionId
 *               - message
 *             properties:
 *               sessionId:
 *                 type: string
 *                 description: Chat session ID
 *               message:
 *                 type: string
 *                 description: Message content
 *               userId:
 *                 type: string
 *                 description: User ID (optional)
 *               attachments:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: File attachments URLs (optional)
 *     responses:
 *       200:
 *         description: Message sent successfully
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
 *                   example: "Message sent successfully"
 *                 messageData:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     content:
 *                       type: string
 *                     sender:
 *                       type: string
 *                       enum: [user, bot, admin]
 *                     timestamp:
 *                       type: string
 *                       format: date-time
 *                 botResponse:
 *                   type: object
 *                   description: Automated bot response (if any)
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         description: Chat session not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
chatbotRouter.post('/message', sendMessage)

/**
 * @swagger
 * /api/chatbot/conversation/{sessionId}:
 *   get:
 *     summary: Get conversation history
 *     description: Retrieve the complete conversation history for a chat session
 *     tags: [Chatbot]
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *         description: Chat session ID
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
 *           default: 50
 *         description: Number of messages per page
 *     responses:
 *       200:
 *         description: Conversation history retrieved successfully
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
 *                   example: "Conversation history retrieved successfully"
 *                 conversation:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     sessionId:
 *                       type: string
 *                     userId:
 *                       type: string
 *                     status:
 *                       type: string
 *                       enum: [active, closed, waiting]
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                     lastActivity:
 *                       type: string
 *                       format: date-time
 *                 messages:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       content:
 *                         type: string
 *                       sender:
 *                         type: string
 *                         enum: [user, bot, admin]
 *                       timestamp:
 *                         type: string
 *                         format: date-time
 *                       attachments:
 *                         type: array
 *                         items:
 *                           type: string
 *                       isRead:
 *                         type: boolean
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
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
chatbotRouter.get('/conversation/:sessionId', getConversation)

/**
 * @swagger
 * /api/chatbot/admin/conversations:
 *   get:
 *     summary: Get all conversations (Admin only)
 *     description: Retrieve all chat conversations for admin management
 *     tags: [Chatbot]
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
 *           default: 20
 *         description: Number of conversations per page
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, closed, waiting, all]
 *           default: all
 *         description: Filter by conversation status
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by user email or session ID
 *       - in: query
 *         name: dateFrom
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter conversations from this date
 *       - in: query
 *         name: dateTo
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter conversations to this date
 *     responses:
 *       200:
 *         description: Conversations retrieved successfully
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
 *                   example: "Conversations retrieved successfully"
 *                 conversations:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       sessionId:
 *                         type: string
 *                       userId:
 *                         type: string
 *                       userEmail:
 *                         type: string
 *                       status:
 *                         type: string
 *                         enum: [active, closed, waiting]
 *                       messageCount:
 *                         type: number
 *                       lastMessage:
 *                         type: object
 *                         properties:
 *                           content:
 *                             type: string
 *                           sender:
 *                             type: string
 *                           timestamp:
 *                             type: string
 *                             format: date-time
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       lastActivity:
 *                         type: string
 *                         format: date-time
 *                 stats:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: number
 *                     active:
 *                       type: number
 *                     closed:
 *                       type: number
 *                     waiting:
 *                       type: number
 *                 pagination:
 *                   type: object
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
chatbotRouter.get('/admin/conversations', adminAuth, getConversations)

/**
 * @swagger
 * /api/chatbot/admin/message:
 *   post:
 *     summary: Send admin message (Admin only)
 *     description: Send a message as an admin in a chat conversation
 *     tags: [Chatbot]
 *     security:
 *       - AdminAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - sessionId
 *               - message
 *             properties:
 *               sessionId:
 *                 type: string
 *                 description: Chat session ID
 *               message:
 *                 type: string
 *                 description: Admin message content
 *               attachments:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: File attachments URLs (optional)
 *               isInternal:
 *                 type: boolean
 *                 default: false
 *                 description: Whether this is an internal admin note
 *     responses:
 *       200:
 *         description: Admin message sent successfully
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
 *                   example: "Admin message sent successfully"
 *                 messageData:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     content:
 *                       type: string
 *                     sender:
 *                       type: string
 *                       example: "admin"
 *                     adminId:
 *                       type: string
 *                     timestamp:
 *                       type: string
 *                       format: date-time
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
chatbotRouter.post('/admin/message', adminAuth, adminSendMessage)

/**
 * @swagger
 * /api/chatbot/admin/conversation/status:
 *   put:
 *     summary: Update conversation status (Admin only)
 *     description: Update the status of a chat conversation
 *     tags: [Chatbot]
 *     security:
 *       - AdminAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - sessionId
 *               - status
 *             properties:
 *               sessionId:
 *                 type: string
 *                 description: Chat session ID
 *               status:
 *                 type: string
 *                 enum: [active, closed, waiting]
 *                 description: New conversation status
 *               reason:
 *                 type: string
 *                 description: Reason for status change (optional)
 *               assignedAdmin:
 *                 type: string
 *                 description: Admin ID to assign to conversation (optional)
 *     responses:
 *       200:
 *         description: Conversation status updated successfully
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
 *                   example: "Conversation status updated successfully"
 *                 conversation:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     sessionId:
 *                       type: string
 *                     status:
 *                       type: string
 *                     assignedAdmin:
 *                       type: string
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
chatbotRouter.put('/admin/conversation/status', adminAuth, updateConversationStatus)

export default chatbotRouter
