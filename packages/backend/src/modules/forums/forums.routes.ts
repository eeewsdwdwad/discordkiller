import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import {
  createPost,
  getPosts,
  getPost,
  updatePost,
  deletePost,
  addReply,
  getReplies,
  votePost,
  pinPost,
  lockPost,
} from './forums.controller.js';

const router = Router();

// Post routes
router.post('/channels/:channelId/posts', authenticate, createPost);
router.get('/channels/:channelId/posts', authenticate, getPosts);
router.get('/posts/:id', authenticate, getPost);
router.patch('/posts/:id', authenticate, updatePost);
router.delete('/posts/:id', authenticate, deletePost);

// Reply routes
router.post('/posts/:id/replies', authenticate, addReply);
router.get('/posts/:id/replies', authenticate, getReplies);

// Vote routes
router.post('/posts/:id/vote', authenticate, votePost);

// Moderation routes
router.post('/posts/:id/pin', authenticate, pinPost);
router.post('/posts/:id/lock', authenticate, lockPost);

export default router;
