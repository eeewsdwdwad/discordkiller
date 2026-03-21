import { Router } from 'express';
import {
  googleAuth,
  googleCallback,
  githubAuth,
  githubCallback,
  discordAuth,
  discordCallback,
  linkOAuthAccount,
  unlinkOAuthAccount,
  getLinkedAccounts,
} from './oauth.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();

// Google OAuth
router.get('/google', googleAuth);
router.get('/google/callback', ...googleCallback);

// GitHub OAuth
router.get('/github', githubAuth);
router.get('/github/callback', ...githubCallback);

// Discord OAuth
router.get('/discord', discordAuth);
router.get('/discord/callback', ...discordCallback);

// Account management (requires authentication)
router.get('/linked', authenticate, getLinkedAccounts);
router.post('/link/:provider', authenticate, linkOAuthAccount);
router.delete('/unlink/:provider', authenticate, unlinkOAuthAccount);

export default router;
