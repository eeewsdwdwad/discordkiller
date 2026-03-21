import { Router } from 'express';
import {
  createServer,
  getUserServers,
  getServerById,
  updateServer,
  deleteServer,
  checkVanityUrl,
  getServerByVanityUrl,
} from './servers.controller.js';
import {
  createInvite,
  joinServer,
  getServerMembers,
  removeMember,
  leaveServer,
  updateMemberRole,
} from './members.controller.js';
import { getServerWebhooks } from '../bots/webhooks.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { createEndpointRateLimiter } from '../../middleware/advanced-rate-limit.js';

const router = Router();

// Server routes
router.post('/', authenticate, createEndpointRateLimiter('serverCreate'), createServer);
router.get('/', authenticate, getUserServers);
router.get('/:id', authenticate, getServerById);
router.get('/:id/webhooks', authenticate, getServerWebhooks);
router.patch('/:id', authenticate, updateServer);
router.delete('/:id', authenticate, deleteServer);

// Vanity URL routes
router.post('/vanity/check', authenticate, checkVanityUrl);
router.get('/vanity/:vanityUrl', authenticate, getServerByVanityUrl);

// Invite routes
router.post('/:id/invites', authenticate, createInvite);
router.post('/join', authenticate, joinServer);

// Member routes
router.get('/:id/members', authenticate, getServerMembers);
router.delete('/:id/members/:userId', authenticate, removeMember);
router.post('/:id/leave', authenticate, leaveServer);
router.patch('/:id/members/:userId', authenticate, updateMemberRole);

export default router;
