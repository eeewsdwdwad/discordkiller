import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import * as friendsController from './friends.controller.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Friend requests
router.post('/requests', friendsController.sendFriendRequest);
router.get('/requests', friendsController.getPendingRequests);
router.post('/requests/:id/accept', friendsController.acceptFriendRequest);
router.post('/requests/:id/decline', friendsController.declineFriendRequest);

// Friends
router.get('/', friendsController.getFriends);
router.get('/online', friendsController.getOnlineFriends);
router.delete('/:id', friendsController.removeFriend);

// Suggestions
router.get('/suggestions', friendsController.getFriendSuggestions);

// Blocking
router.post('/block/:id', friendsController.blockUser);
router.delete('/block/:id', friendsController.unblockUser);
router.get('/blocked', friendsController.getBlockedUsers);

export default router;
