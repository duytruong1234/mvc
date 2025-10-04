import express from 'express';
import { 
    addReview, 
    getProductReviews, 
    updateReview, 
    deleteReview, 
    markReviewHelpful, 
    getUserReviews,
    getAllReviews,
    updateReviewStatus
} from '../controllers/reviewController.js';
import authUser from '../middleware/auth.js';
import adminAuth from '../middleware/adminAuth.js';

const reviewRouter = express.Router();

/**
 * @swagger
 * /api/review/add:
 *   post:
 *     summary: Add product review
 *     description: Add a new review for a product (authenticated users only)
 *     tags: [Reviews]
 *     security:
 *       - TokenAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *               - rating
 *               - comment
 *             properties:
 *               productId:
 *                 type: string
 *                 description: The product ID to review
 *               orderId:
 *                 type: string
 *                 description: The order ID (for verified purchases)
 *               rating:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 5
 *                 description: Rating from 1 to 5 stars
 *               comment:
 *                 type: string
 *                 description: Review comment/text
 *               title:
 *                 type: string
 *                 description: Review title (optional)
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Review images URLs (optional)
 *     responses:
 *       201:
 *         description: Review added successfully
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
 *                   example: "Review added successfully"
 *                 review:
 *                   type: object
 *                   description: Created review object
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
reviewRouter.post('/add', authUser, addReview);

/**
 * @swagger
 * /api/review/update:
 *   post:
 *     summary: Update existing review
 *     description: Update a review that belongs to the authenticated user
 *     tags: [Reviews]
 *     security:
 *       - TokenAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - reviewId
 *             properties:
 *               reviewId:
 *                 type: string
 *                 description: The review ID to update
 *               rating:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 5
 *                 description: Updated rating from 1 to 5 stars
 *               comment:
 *                 type: string
 *                 description: Updated review comment/text
 *               title:
 *                 type: string
 *                 description: Updated review title
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Updated review images URLs
 *     responses:
 *       200:
 *         description: Review updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         description: Not authorized to update this review
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
reviewRouter.post('/update', authUser, updateReview);

/**
 * @swagger
 * /api/review/delete:
 *   post:
 *     summary: Delete review
 *     description: Delete a review that belongs to the authenticated user
 *     tags: [Reviews]
 *     security:
 *       - TokenAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - reviewId
 *             properties:
 *               reviewId:
 *                 type: string
 *                 description: The review ID to delete
 *     responses:
 *       200:
 *         description: Review deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         description: Not authorized to delete this review
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
reviewRouter.post('/delete', authUser, deleteReview);

/**
 * @swagger
 * /api/review/helpful:
 *   post:
 *     summary: Mark review as helpful
 *     description: Mark a review as helpful or remove helpful mark
 *     tags: [Reviews]
 *     security:
 *       - TokenAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - reviewId
 *             properties:
 *               reviewId:
 *                 type: string
 *                 description: The review ID to mark as helpful
 *               helpful:
 *                 type: boolean
 *                 description: True to mark as helpful, false to remove helpful mark
 *                 default: true
 *     responses:
 *       200:
 *         description: Review helpfulness updated successfully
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
 *                   example: "Review marked as helpful"
 *                 helpfulCount:
 *                   type: number
 *                   description: Updated helpful count
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
reviewRouter.post('/helpful', authUser, markReviewHelpful);

/**
 * @swagger
 * /api/review/user:
 *   post:
 *     summary: Get user reviews
 *     description: Retrieve all reviews written by the authenticated user
 *     tags: [Reviews]
 *     security:
 *       - TokenAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               page:
 *                 type: integer
 *                 default: 1
 *                 description: Page number for pagination
 *               limit:
 *                 type: integer
 *                 default: 10
 *                 description: Number of reviews per page
 *     responses:
 *       200:
 *         description: User reviews retrieved successfully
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
 *                   example: "User reviews retrieved successfully"
 *                 reviews:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       productId:
 *                         type: string
 *                       productName:
 *                         type: string
 *                       rating:
 *                         type: number
 *                       comment:
 *                         type: string
 *                       title:
 *                         type: string
 *                       images:
 *                         type: array
 *                         items:
 *                           type: string
 *                       helpfulCount:
 *                         type: number
 *                       status:
 *                         type: string
 *                         enum: [pending, approved, rejected]
 *                       createdAt:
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
reviewRouter.post('/user', authUser, getUserReviews);

/**
 * @swagger
 * /api/review/product:
 *   post:
 *     summary: Get product reviews
 *     description: Retrieve all approved reviews for a specific product
 *     tags: [Reviews]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *             properties:
 *               productId:
 *                 type: string
 *                 description: The product ID to get reviews for
 *               page:
 *                 type: integer
 *                 default: 1
 *                 description: Page number for pagination
 *               limit:
 *                 type: integer
 *                 default: 10
 *                 description: Number of reviews per page
 *               sortBy:
 *                 type: string
 *                 enum: [newest, oldest, rating_high, rating_low, helpful]
 *                 default: newest
 *                 description: Sort order for reviews
 *               ratingFilter:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 5
 *                 description: Filter by specific rating (optional)
 *     responses:
 *       200:
 *         description: Product reviews retrieved successfully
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
 *                   example: "Product reviews retrieved successfully"
 *                 reviews:
 *                   type: array
 *                   items:
 *                     type: object
 *                 averageRating:
 *                   type: number
 *                   format: float
 *                   description: Average rating for the product
 *                 totalReviews:
 *                   type: number
 *                   description: Total number of reviews
 *                 ratingDistribution:
 *                   type: object
 *                   properties:
 *                     5:
 *                       type: number
 *                     4:
 *                       type: number
 *                     3:
 *                       type: number
 *                     2:
 *                       type: number
 *                     1:
 *                       type: number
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
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
reviewRouter.post('/product', getProductReviews);

/**
 * @swagger
 * /api/review/admin/all:
 *   post:
 *     summary: Get all reviews (Admin only)
 *     description: Retrieve all reviews for admin management including pending ones
 *     tags: [Reviews]
 *     security:
 *       - AdminAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               page:
 *                 type: integer
 *                 default: 1
 *                 description: Page number for pagination
 *               limit:
 *                 type: integer
 *                 default: 10
 *                 description: Number of reviews per page
 *               status:
 *                 type: string
 *                 enum: [pending, approved, rejected, all]
 *                 default: all
 *                 description: Filter by review status
 *               productId:
 *                 type: string
 *                 description: Filter by specific product ID
 *               userId:
 *                 type: string
 *                 description: Filter by specific user ID
 *     responses:
 *       200:
 *         description: All reviews retrieved successfully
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
 *                   example: "All reviews retrieved successfully"
 *                 reviews:
 *                   type: array
 *                   items:
 *                     type: object
 *                 pagination:
 *                   type: object
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
reviewRouter.post('/admin/all', adminAuth, getAllReviews);

/**
 * @swagger
 * /api/review/admin/status:
 *   post:
 *     summary: Update review status (Admin only)
 *     description: Approve, reject, or update the status of a review
 *     tags: [Reviews]
 *     security:
 *       - AdminAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - reviewId
 *               - status
 *             properties:
 *               reviewId:
 *                 type: string
 *                 description: The review ID to update
 *               status:
 *                 type: string
 *                 enum: [pending, approved, rejected]
 *                 description: New status for the review
 *               adminNote:
 *                 type: string
 *                 description: Admin note for the status change (optional)
 *     responses:
 *       200:
 *         description: Review status updated successfully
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
reviewRouter.post('/admin/status', adminAuth, updateReviewStatus);

export default reviewRouter;
