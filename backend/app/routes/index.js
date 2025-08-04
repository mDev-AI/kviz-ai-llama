import { Router } from 'express';
import authRoutes from './authRoutes.js';
import subjectRoutes from './subjectRoutes.js';
import quizRoutes from './quizRoutes.js';
import userRoutes from './userRoutes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/subjects', subjectRoutes);
router.use('/quiz', quizRoutes);
router.use('/user', userRoutes);

export default router;
