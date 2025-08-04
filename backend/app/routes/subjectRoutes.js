import { Router } from 'express';
import * as subjectController from '../controllers/subjectController.js';

const router = Router();

// Get all subjects
router.get('/', subjectController.getSubjects);

// Get topics for a specific subject id
router.get('/:id/topics', subjectController.getTopics);

export default router;
