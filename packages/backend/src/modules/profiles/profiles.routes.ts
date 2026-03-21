import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import {
  listProfiles,
  getProfile,
  createProfile,
  updateProfile,
  deleteProfile,
  cloneProfile,
  bulkCreateProfiles,
  bulkDeleteProfiles,
} from './profiles.controller.js';
import {
  getFingerprint,
  updateFingerprint,
  randomizeFingerprint,
} from './fingerprint.controller.js';
import {
  listGroups,
  createGroup,
  updateGroup,
  deleteGroup,
} from './groups.controller.js';
import {
  listPresets,
  getPreset,
} from './presets.controller.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Profile routes
router.get('/profiles', listProfiles);
router.post('/profiles', createProfile);
router.get('/profiles/:id', getProfile);
router.patch('/profiles/:id', updateProfile);
router.delete('/profiles/:id', deleteProfile);
router.post('/profiles/:id/clone', cloneProfile);
router.post('/profiles/bulk-create', bulkCreateProfiles);
router.post('/profiles/bulk-delete', bulkDeleteProfiles);

// Fingerprint routes
router.get('/profiles/:id/fingerprint', getFingerprint);
router.patch('/profiles/:id/fingerprint', updateFingerprint);
router.post('/profiles/:id/fingerprint/randomize', randomizeFingerprint);

// Group routes
router.get('/groups', listGroups);
router.post('/groups', createGroup);
router.patch('/groups/:id', updateGroup);
router.delete('/groups/:id', deleteGroup);

// Preset routes
router.get('/presets', listPresets);
router.get('/presets/:id', getPreset);

export default router;
