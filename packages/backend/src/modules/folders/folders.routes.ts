import { Router } from 'express';
import {
  createFolder,
  getUserFolders,
  updateFolder,
  deleteFolder,
} from './folders.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();

router.post('/', authenticate, createFolder);
router.get('/', authenticate, getUserFolders);
router.patch('/:id', authenticate, updateFolder);
router.delete('/:id', authenticate, deleteFolder);

export default router;
