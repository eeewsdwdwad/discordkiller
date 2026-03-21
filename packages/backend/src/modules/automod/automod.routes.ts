import { Router } from 'express';
import {
  getAutoModRules,
  createAutoModRule,
  updateAutoModRule,
  deleteAutoModRule,
  getModActions,
} from './automod.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();

// AutoMod rules
router.get('/servers/:serverId/automod/rules', authenticate, getAutoModRules);
router.post('/servers/:serverId/automod/rules', authenticate, createAutoModRule);
router.patch('/servers/:serverId/automod/rules/:ruleId', authenticate, updateAutoModRule);
router.delete('/servers/:serverId/automod/rules/:ruleId', authenticate, deleteAutoModRule);

// Mod action log
router.get('/servers/:serverId/automod/actions', authenticate, getModActions);

export default router;
