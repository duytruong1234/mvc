 import express from 'express';
import { getSafetyDashboardStats } from '../controllers/safetyDashboardController.js';
import adminAuth from '../middleware/adminAuth.js';

const router = express.Router();

/**
 * @swagger
 * /api/safety-dashboard/stats:
 *   get:
 *     summary: Get safety equipment dashboard statistics
 *     description: Retrieve comprehensive statistics for safety equipment dashboard including equipment usage, compliance, and safety metrics
 *     tags: [Dashboard]
 *     security:
 *       - AdminAuth: []
 *     responses:
 *       200:
 *         description: Safety dashboard statistics retrieved successfully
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
 *                   example: "Safety dashboard statistics retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalEquipment:
 *                       type: number
 *                       description: Total safety equipment in inventory
 *                       example: 1250
 *                     activeEquipment:
 *                       type: number
 *                       description: Currently active/assigned equipment
 *                       example: 1180
 *                     maintenanceRequired:
 *                       type: number
 *                       description: Equipment requiring maintenance
 *                       example: 45
 *                     expiredEquipment:
 *                       type: number
 *                       description: Equipment past expiry date
 *                       example: 23
 *                     complianceRate:
 *                       type: number
 *                       format: float
 *                       description: Overall compliance rate percentage
 *                       example: 94.2
 *                     totalUsers:
 *                       type: number
 *                       description: Total users with safety equipment
 *                       example: 580
 *                     equipmentCategories:
 *                       type: array
 *                       description: Equipment breakdown by category
 *                       items:
 *                         type: object
 *                         properties:
 *                           category:
 *                             type: string
 *                             example: "Head Protection"
 *                           count:
 *                             type: number
 *                             example: 320
 *                           active:
 *                             type: number
 *                             example: 305
 *                           compliance:
 *                             type: number
 *                             format: float
 *                             example: 95.3
 *                     recentInspections:
 *                       type: array
 *                       description: Recent equipment inspections
 *                       items:
 *                         type: object
 *                         properties:
 *                           equipmentId:
 *                             type: string
 *                             description: Equipment ID
 *                           equipmentName:
 *                             type: string
 *                             description: Equipment name
 *                             example: "Safety Helmet Model A1"
 *                           inspectionDate:
 *                             type: string
 *                             format: date-time
 *                             description: Last inspection date
 *                           status:
 *                             type: string
 *                             enum: [passed, failed, pending]
 *                             example: "passed"
 *                           inspector:
 *                             type: string
 *                             description: Inspector name
 *                             example: "John Smith"
 *                           notes:
 *                             type: string
 *                             description: Inspection notes
 *                     upcomingMaintenance:
 *                       type: array
 *                       description: Equipment requiring upcoming maintenance
 *                       items:
 *                         type: object
 *                         properties:
 *                           equipmentId:
 *                             type: string
 *                             description: Equipment ID
 *                           equipmentName:
 *                             type: string
 *                             description: Equipment name
 *                           dueDate:
 *                             type: string
 *                             format: date-time
 *                             description: Maintenance due date
 *                           priority:
 *                             type: string
 *                             enum: [low, medium, high, critical]
 *                             example: "high"
 *                           daysUntilDue:
 *                             type: number
 *                             description: Days until maintenance is due
 *                             example: 7
 *                     complianceByDepartment:
 *                       type: array
 *                       description: Safety compliance by department
 *                       items:
 *                         type: object
 *                         properties:
 *                           department:
 *                             type: string
 *                             example: "Manufacturing"
 *                           totalUsers:
 *                             type: number
 *                             example: 150
 *                           compliantUsers:
 *                             type: number
 *                             example: 142
 *                           complianceRate:
 *                             type: number
 *                             format: float
 *                             example: 94.7
 *                           missingEquipment:
 *                             type: number
 *                             example: 8
 *                     alerts:
 *                       type: array
 *                       description: Active safety alerts
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                             description: Alert ID
 *                           type:
 *                             type: string
 *                             enum: [maintenance, expiry, compliance, inspection]
 *                             example: "maintenance"
 *                           severity:
 *                             type: string
 *                             enum: [low, medium, high, critical]
 *                             example: "high"
 *                           message:
 *                             type: string
 *                             example: "45 equipment items require maintenance within 7 days"
 *                           count:
 *                             type: number
 *                             example: 45
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                             description: Alert creation date
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get('/stats', adminAuth, getSafetyDashboardStats);

export default router;