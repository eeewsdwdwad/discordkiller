import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import {
  upsertUserNote,
  getUserNote,
  deleteUserNote,
  getAllUserNotes,
} from './notes.controller.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all notes created by current user
router.get('/notes', getAllUserNotes);

// Get note for specific user
router.get('/users/:id/note', getUserNote);

// Add or update note for specific user
router.post('/users/:id/note', upsertUserNote);

// Delete note for specific user
router.delete('/users/:id/note', deleteUserNote);

export default router;
