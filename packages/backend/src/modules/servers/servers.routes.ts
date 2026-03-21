import { Router } from 'express';
import {
  createServer,
  getUserServers,
  getServerById,
  updateServer,
  deleteServer,
} from './servers.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();

router.post('/', authenticate, createServer);
router.get('/', authenticate, getUserServers);
router.get('/:id', authenticate, getServerById);
router.patch('/:id', authenticate, updateServer);
router.delete('/:id', authenticate, deleteServer);

export default router;
