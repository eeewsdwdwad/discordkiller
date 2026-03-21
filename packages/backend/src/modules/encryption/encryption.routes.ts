import { Router } from 'express';
import encryptionController from './encryption.controller.js';

const router = Router();

router.use('/encryption', encryptionController);

export default router;
