import { PrismaClient } from '@prisma/client';
import { generateQuestions, evaluateAnswer } from './aiService.js';

const prisma = new PrismaClient();

/**
 * Start a new quiz for a user on a given subject. This function
 * generates questions via the AI service and persists the quiz along
 * with the generated questions. The user will only see the
 * question text and options; the correct answers remain hidden on
 * the client to prevent cheating.
 *
 * @param {Object} params
 * @param {number} params.userId - ID of the user starting the quiz
 * @param {number} params.subjectId - ID of the subject being quizzed
 * @param {number} [params.count=5] - Number of questions to generate
 * @returns {Promise<{ quizId: number, questions: Array<{question: string, options: string[]}> }>}
 */
export async function startQuiz({ userId, subjectId, count = 5 }) {
  const subject = await prisma.subject.findUnique({ where: { id: Number(subjectId) } });
  if (!subject) throw new Error('Subject not found');

  const desired = Math.max(1, Math.min(3, count)); // clamp to 3 for speed on CPU
  const rawQuestions = await generateQuestions(subject.name, desired);
  // Validate the structure of the returned questions
  const questions = rawQuestions.map(q => {
    if (typeof q.question !== 'string' || !Array.isArray(q.options) || typeof q.correctAnswer !== 'string') {
      throw new Error('Invalid question format returned from AI');
    }
    // Return only what we need for the client
    return {
      question: q.question,
      options: q.options
    };
  });
  // Persist the quiz with the full question objects (including correctAnswer)
  const quiz = await prisma.quiz.create({
    data: {
      userId: Number(userId),
      subjectId: Number(subjectId),
      questions: JSON.stringify(rawQuestions)
    }
  });
  return { quizId: quiz.id, questions };
}

/**
 * Submit an answer for a specific question within a quiz. The user's
 * answer is evaluated via the AI service which returns a score
 * between 1 and 5. The result is saved and the user's total points
 * are updated. The function returns the awarded score and the
 * correct answer.
 *
 * @param {Object} params
 * @param {number} params.userId - ID of the authenticated user
 * @param {number} params.quizId - ID of the quiz
 * @param {number} params.questionIndex - Index of the question within the quiz
 * @param {string} params.userAnswer - The answer provided by the user
 * @returns {Promise<{ points: number, correctAnswer: string }>}
 */
export async function submitAnswer({ userId, quizId, questionIndex, userAnswer }) {
  // Fetch the quiz and validate ownership
  const quiz = await prisma.quiz.findUnique({ where: { id: Number(quizId) } });
  if (!quiz) {
    throw new Error('Quiz not found');
  }
  if (quiz.userId !== Number(userId)) {
    throw new Error('You are not authorised to answer this quiz');
  }
  // After fetching quiz
  const questions = JSON.parse(quiz.questions);
  if (!Array.isArray(questions) || questionIndex < 0 || questionIndex >= questions.length) {
    throw new Error('Invalid question index');
  }
  const questionObj = questions[questionIndex];
  const { question, correctAnswer } = questionObj;
  // Evaluate the answer via AI
  const points = await evaluateAnswer({ question, correctAnswer, userAnswer });
  // Persist the result
  const result = await prisma.userQuizResult.create({
    data: {
      userId: Number(userId),
      quizId: Number(quizId),
      question,
      userAnswer,
      correctAnswer,
      points
    }
  });
  // Update user's total points
  await prisma.user.update({
    where: { id: Number(userId) },
    data: {
      points: {
        increment: points
      }
    }
  });
  return { points, correctAnswer };
}
