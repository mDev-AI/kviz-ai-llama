import * as quizService from '../services/quizService.js';

/**
 * Start a new quiz for the authenticated user. Expects `subjectId`
 * and optionally `count` in the request body. Returns the quiz ID
 * and the generated questions without the answers.
 */
export async function startQuiz(req, res, next) {
  try {
    const { subjectId, count } = req.body;
    if (!subjectId) {
      return res.status(400).json({ error: 'subjectId is required' });
    }
    const { quizId, questions } = await quizService.startQuiz({
      userId: req.user.id,
      subjectId,
      count: count || 5
    });
    res.status(201).json({ quizId, questions });
  } catch (err) {
    next(err);
  }
}

/**
 * Submit an answer for a specific question in a quiz. Expects
 * `quizId`, `questionIndex` and `answer` in the request body.
 * Returns the points awarded and the correct answer.
 */
export async function submitAnswer(req, res, next) {
  try {
    const { quizId, questionIndex, answer } = req.body;
    if (quizId == null || questionIndex == null || !answer) {
      return res.status(400).json({ error: 'quizId, questionIndex and answer are required' });
    }
    const { points, correctAnswer } = await quizService.submitAnswer({
      userId: req.user.id,
      quizId,
      questionIndex,
      userAnswer: answer
    });
    res.json({ points, correctAnswer });
  } catch (err) {
    next(err);
  }
}
