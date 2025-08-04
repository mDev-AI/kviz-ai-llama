// Seed script to populate the database with initial subjects and topics.
// Run this script with `node prisma/seed.js` after generating the
// Prisma client.

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Upsert subjects and their topics. Upsert prevents duplicate entries
  // if the seed is run multiple times.
  const subjects = [
    {
      name: 'Mathematics',
      topics: ['Algebra', 'Geometry', 'Calculus']
    },
    {
      name: 'History',
      topics: ['Ancient Civilisations', 'Middle Ages', 'Modern History']
    },
    {
      name: 'Science',
      topics: ['Physics', 'Chemistry', 'Biology']
    },
    {
      name: 'Geography',
      topics: ['World Geography', 'Physical Geography', 'Human Geography']
    }
  ];

  for (const subj of subjects) {
    const subject = await prisma.subject.upsert({
      where: { name: subj.name },
      update: {},
      create: { name: subj.name }
    });

    // Upsert each topic using the composite unique key
    for (const topicName of subj.topics) {
      await prisma.topic.upsert({
        where: { name_subjectId: { name: topicName, subjectId: subject.id } },
        update: {},
        create: { name: topicName, subjectId: subject.id }
      });
    }
  }
  console.log('Database seeded');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
