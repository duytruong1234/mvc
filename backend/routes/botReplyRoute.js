import express from 'express'
import {
  getBotReplies,
  createBotReply,
  updateBotReply,
  deleteBotReply,
  testBotReply,
  bulkImportReplies
} from '../controllers/botReplyController.js'
import adminAuth from '../middleware/adminAuth.js'

const botReplyRouter = express.Router()

/**
 * @swagger
 * /api/bot-replies:
 *   get:
 *     summary: Get all bot replies (Admin only)
 *     description: Retrieve all automated bot replies for management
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
 *         description: Number of replies per page
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by keyword or trigger
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filter by active status
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by reply category
 *     responses:
 *       200:
 *         description: Bot replies retrieved successfully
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
 *                   example: "Bot replies retrieved successfully"
 *                 replies:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       keyword:
 *                         type: string
 *                         description: Trigger keyword for this reply
 *                       response:
 *                         type: string
 *                         description: Bot response text
 *                       category:
 *                         type: string
 *                         description: Reply category
 *                       priority:
 *                         type: number
 *                         description: Reply priority (higher = more priority)
 *                       isActive:
 *                         type: boolean
 *                         description: Whether reply is active
 *                       usageCount:
 *                         type: number
 *                         description: Number of times this reply was used
 *                       conditions:
 *                         type: array
 *                         items:
 *                           type: string
 *                         description: Additional matching conditions
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       updatedAt:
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
botReplyRouter.get('/', adminAuth, getBotReplies)

/**
 * @swagger
 * /api/bot-replies:
 *   post:
 *     summary: Create new bot reply (Admin only)
 *     description: Create a new automated bot reply with keywords and response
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
 *               - keyword
 *               - response
 *             properties:
 *               keyword:
 *                 type: string
 *                 description: Trigger keyword or phrase
 *               response:
 *                 type: string
 *                 description: Bot response text
 *               category:
 *                 type: string
 *                 description: Reply category (e.g., greeting, support, products)
 *               priority:
 *                 type: number
 *                 default: 1
 *                 description: Reply priority (1-10, higher = more priority)
 *               isActive:
 *                 type: boolean
 *                 default: true
 *                 description: Whether reply is active
 *               conditions:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Additional matching conditions or keywords
 *               alternatives:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Alternative response variations
 *     responses:
 *       201:
 *         description: Bot reply created successfully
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
 *                   example: "Bot reply created successfully"
 *                 reply:
 *                   type: object
 *                   description: Created bot reply object
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
botReplyRouter.post('/', adminAuth, createBotReply)

/**
 * @swagger
 * /api/bot-replies/{id}:
 *   put:
 *     summary: Update bot reply (Admin only)
 *     description: Update an existing bot reply
 *     tags: [Chatbot]
 *     security:
 *       - AdminAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Bot reply ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               keyword:
 *                 type: string
 *                 description: Trigger keyword or phrase
 *               response:
 *                 type: string
 *                 description: Bot response text
 *               category:
 *                 type: string
 *                 description: Reply category
 *               priority:
 *                 type: number
 *                 description: Reply priority
 *               isActive:
 *                 type: boolean
 *                 description: Whether reply is active
 *               conditions:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Additional matching conditions
 *               alternatives:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Alternative response variations
 *     responses:
 *       200:
 *         description: Bot reply updated successfully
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
 *                   example: "Bot reply updated successfully"
 *                 reply:
 *                   type: object
 *                   description: Updated bot reply object
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
botReplyRouter.put('/:id', adminAuth, updateBotReply)

/**
 * @swagger
 * /api/bot-replies/{id}:
 *   delete:
 *     summary: Delete bot reply (Admin only)
 *     description: Delete a bot reply from the system
 *     tags: [Chatbot]
 *     security:
 *       - AdminAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Bot reply ID to delete
 *     responses:
 *       200:
 *         description: Bot reply deleted successfully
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
 *                   example: "Bot reply deleted successfully"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
botReplyRouter.delete('/:id', adminAuth, deleteBotReply)

/**
 * @swagger
 * /api/bot-replies/test:
 *   post:
 *     summary: Test bot reply matching (Admin only)
 *     description: Test which bot reply would be triggered by a specific message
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
 *               - message
 *             properties:
 *               message:
 *                 type: string
 *                 description: Test message to match against bot replies
 *               context:
 *                 type: object
 *                 description: Additional context for testing (optional)
 *                 properties:
 *                   userId:
 *                     type: string
 *                   sessionId:
 *                     type: string
 *                   previousMessages:
 *                     type: array
 *                     items:
 *                       type: string
 *     responses:
 *       200:
 *         description: Bot reply test completed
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
 *                   example: "Bot reply test completed"
 *                 testMessage:
 *                   type: string
 *                   description: The test message that was sent
 *                 matchedReply:
 *                   type: object
 *                   description: The bot reply that matched (if any)
 *                   properties:
 *                     _id:
 *                       type: string
 *                     keyword:
 *                       type: string
 *                     response:
 *                       type: string
 *                     category:
 *                       type: string
 *                     priority:
 *                       type: number
 *                     matchScore:
 *                       type: number
 *                       description: How well the message matched (0-1)
 *                 alternativeMatches:
 *                   type: array
 *                   items:
 *                     type: object
 *                   description: Other potential matches with lower scores
 *                 botResponse:
 *                   type: string
 *                   description: The actual response that would be sent
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
botReplyRouter.post('/test', adminAuth, testBotReply)

/**
 * @swagger
 * /api/bot-replies/bulk-import:
 *   post:
 *     summary: Bulk import bot replies (Admin only)
 *     description: Import multiple bot replies at once from JSON data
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
 *               - replies
 *             properties:
 *               replies:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - keyword
 *                     - response
 *                   properties:
 *                     keyword:
 *                       type: string
 *                     response:
 *                       type: string
 *                     category:
 *                       type: string
 *                     priority:
 *                       type: number
 *                     isActive:
 *                       type: boolean
 *                     conditions:
 *                       type: array
 *                       items:
 *                         type: string
 *               overwriteExisting:
 *                 type: boolean
 *                 default: false
 *                 description: Whether to overwrite existing replies with same keywords
 *               defaultCategory:
 *                 type: string
 *                 default: "imported"
 *                 description: Default category for imported replies
 *     responses:
 *       200:
 *         description: Bulk import completed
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
 *                   example: "Bulk import completed successfully"
 *                 results:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: number
 *                       description: Total number of replies in import
 *                     imported:
 *                       type: number
 *                       description: Number of replies successfully imported
 *                     updated:
 *                       type: number
 *                       description: Number of existing replies updated
 *                     skipped:
 *                       type: number
 *                       description: Number of replies skipped
 *                     failed:
 *                       type: number
 *                       description: Number of replies that failed to import
 *                     errors:
 *                       type: array
 *                       items:
 *                         type: string
 *                       description: List of error messages for failed imports
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
botReplyRouter.post('/bulk-import', adminAuth, bulkImportReplies)

export default botReplyRouter
