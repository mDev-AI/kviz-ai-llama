import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Fetch the profile of a user including total points and average
 * score. The average score is calculated from all quiz results and
 * rounded to two decimal places. The function also returns a
 * summary of past quizzes.
 *
 * @param {number} userId - ID of the authenticated user
 * @returns {Promise<Object>} User profile data
 */
export async function getUserProfile(userId) {
  const id = Number(userId);
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      results: true,
      quizzes: true
    }
  });
  if (!user) {
    throw new Error('User not found');
  }
  const totalPoints = user.points;
  const totalResults = user.results.length;
  let averageScore = null;
  if (totalResults > 0) {
    const sumPoints = user.results.reduce((acc, r) => acc + r.points, 0);
    averageScore = Number((sumPoints / totalResults).toFixed(2));
  }
  // Build a history summary of quizzes with their creation date and number of questions answered
  const history = await Promise.all(
    user.quizzes.map(async (quiz) => {
      const answeredCount = await prisma.userQuizResult.count({ where: { quizId: quiz.id } });
      return {
        quizId: quiz.id,
        subjectId: quiz.subjectId,
        createdAt: quiz.createdAt,
        totalQuestions: quiz.questions.length,
        answeredCount
      };
    })
  );
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    points: totalPoints,
    averageScore,
    quizzes: history
  };
}
