import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import {
  getDiscoveryServers,
  getServerPreview,
  submitServerToDiscovery,
  updateDiscoveryListing,
  removeFromDiscovery,
  getCategories,
  getTrendingServers,
} from './discovery.controller.js';

const router = Router();

// Public routes (with optional auth)
router.get('/servers', authenticate, getDiscoveryServers);
router.get('/servers/:serverId', authenticate, getServerPreview);
router.get('/categories', authenticate, getCategories);
router.get('/trending', authenticate, getTrendingServers);

// Protected routes (require auth)
router.post('/servers', authenticate, submitServerToDiscovery);
router.patch('/servers/:serverId', authenticate, updateDiscoveryListing);
router.delete('/servers/:serverId', authenticate, removeFromDiscovery);

export default router;
