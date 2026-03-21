import { Router } from 'express';
import { register, login, getMe, refreshToken } from './auth.controller.js';
import { verifyAge } from './age-verification.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authenticate, getMe);
router.post('/refresh', refreshToken);
router.post('/verify-age', authenticate, verifyAge);

export default router;
