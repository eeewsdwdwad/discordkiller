import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import {
  getAuditLog,
  exportAuditLog,
  getAuditLogFilters,
} from './audit.controller.js';

const router = Router();

// All audit routes require authentication
router.use(authenticate);

// Get audit log with filters
router.get('/servers/:id/audit-log', getAuditLog);

// Export audit log
router.get('/servers/:id/audit-log/export', exportAuditLog);

// Get available filter options
router.get('/servers/:id/audit-log/filters', getAuditLogFilters);

export default router;
