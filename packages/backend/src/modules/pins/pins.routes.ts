import { Router } from 'express';
import { pinMessage, unpinMessage, getChannelPins } from './pins.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();

// Message pin/unpin routes (mounted at /api/messages)
router.post('/messages/:id/pin', authenticate, pinMessage);
router.delete('/messages/:id/unpin', authenticate, unpinMessage);

// Channel pins list route
router.get('/channels/:id/pins', authenticate, getChannelPins);

export default router;
