import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import * as dmsController from './dms.controller.js';

const router = Router();

router.post('/', authenticate, dmsController.sendDM);
router.get('/conversations', authenticate, dmsController.getConversations);
router.get('/:userId', authenticate, dmsController.getDMHistory);
router.patch('/:id', authenticate, dmsController.editDM);
router.delete('/:id', authenticate, dmsController.deleteDM);
router.post('/:id/read', authenticate, dmsController.markAsRead);
router.post('/read-all/:userId', authenticate, dmsController.markAllAsRead);

export default router;
