import { Router } from 'express';
import * as userController from '../controllers/userController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

// Get the authenticated user's profile
router.get('/profile', authenticate, userController.getProfile);

export default router;
