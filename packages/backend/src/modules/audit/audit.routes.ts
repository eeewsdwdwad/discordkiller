import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import {
  getAuditLog,
  exportAuditLog,
  getAuditLogFilters,
} from './audit.controller.js';

const router = Router();

// Get audit log with filters
router.get('/servers/:id/audit-log', authenticate, getAuditLog);

// Export audit log
router.get('/servers/:id/audit-log/export', authenticate, exportAuditLog);

// Get available filter options
router.get('/servers/:id/audit-log/filters', authenticate, getAuditLogFilters);

export default router;
