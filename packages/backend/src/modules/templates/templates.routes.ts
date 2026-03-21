import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import {
  createTemplate,
  getTemplates,
  getTemplate,
  applyTemplate,
  updateTemplate,
  deleteTemplate,
  addReview,
  getReviews,
} from './templates.controller.js';

const router = Router();

router.post('/', authenticate, createTemplate);
router.get('/', authenticate, getTemplates);
router.get('/:id', authenticate, getTemplate);
router.post('/:id/apply', authenticate, applyTemplate);
router.patch('/:id', authenticate, updateTemplate);
router.delete('/:id', authenticate, deleteTemplate);
router.post('/:id/reviews', authenticate, addReview);
router.get('/:id/reviews', authenticate, getReviews);

export default router;
