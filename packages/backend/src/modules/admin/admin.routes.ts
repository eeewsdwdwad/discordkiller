import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { requireAdmin } from './admin.middleware.js';
import {
  getSystemStats,
  getUsers,
  getUserDetails,
  deleteUser,
  getServers,
  deleteServer,
  getAuditLogs,
} from './admin.controller.js';

const router = Router();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(requireAdmin);

// System stats
router.get('/stats', getSystemStats);

// User management
router.get('/users', getUsers);
router.get('/users/:id', getUserDetails);
router.delete('/users/:id', deleteUser);

// Server management
router.get('/servers', getServers);
router.delete('/servers/:id', deleteServer);

// Audit logs
router.get('/audit-logs', getAuditLogs);

export default router;
