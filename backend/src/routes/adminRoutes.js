const express = require('express');
const router = express.Router();

const { getAllUsers, toggleUserStatus, getStats } = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

// All admin routes require auth + admin role
router.use(authenticate, authorize('admin'));

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Admin-only endpoints
 */

/**
 * @swagger
 * /api/v1/admin/users:
 *   get:
 *     summary: Get all users (admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User list
 *       403:
 *         description: Admin access required
 */
router.get('/users', getAllUsers);

/**
 * @swagger
 * /api/v1/admin/users/{id}/toggle:
 *   patch:
 *     summary: Toggle user active status (admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Status toggled
 */
router.patch('/users/:id/toggle', toggleUserStatus);

/**
 * @swagger
 * /api/v1/admin/stats:
 *   get:
 *     summary: Get platform stats (admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Platform statistics
 */
router.get('/stats', getStats);

module.exports = router;
