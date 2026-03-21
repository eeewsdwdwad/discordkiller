import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import * as TwoFAController from './twofa.controller.js';

const router = Router();

// Protected routes (require authentication)
router.post('/setup', authenticate, TwoFAController.setup2FA);
router.post('/enable', authenticate, TwoFAController.enable2FA);
router.post('/disable', authenticate, TwoFAController.disable2FA);
router.post('/backup-codes', authenticate, TwoFAController.regenerateBackupCodes);
router.get('/status', authenticate, TwoFAController.get2FAStatus);

// Public routes (for login flow)
router.post('/verify', TwoFAController.verify2FA);
router.post('/verify-backup', TwoFAController.verifyBackupCode);

export default router;
