import { Router } from 'express';
import * as authController from '../controllers/authController.js';

const router = Router();

// Register a new user
router.post('/register', authController.register);

// Login an existing user
router.post('/login', authController.login);

export default router;
