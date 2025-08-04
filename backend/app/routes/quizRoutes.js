import { Router } from 'express';
import * as quizController from '../controllers/quizController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

// Start a new quiz (requires authentication)
router.post('/start', authenticate, quizController.startQuiz);

// Submit an answer for a quiz question (requires authentication)
router.post('/answer', authenticate, quizController.submitAnswer);

export default router;
