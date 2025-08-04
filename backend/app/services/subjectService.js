import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Fetch all subjects from the database.
 *
 * @returns {Promise<Array>} List of subjects
 */
export async function getAllSubjects() {
  return prisma.subject.findMany({ orderBy: { name: 'asc' } });
}

/**
 * Fetch topics for a given subject id.
 *
 * @param {number} subjectId - The ID of the subject
 * @returns {Promise<Array>} List of topics
 */
export async function getTopicsForSubject(subjectId) {
  return prisma.topic.findMany({
    where: { subjectId: Number(subjectId) },
    orderBy: { name: 'asc' }
  });
}
