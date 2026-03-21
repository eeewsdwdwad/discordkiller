import prisma from '../config/database.js';
import { logger } from '../utils/logger.js';

async function seedBadges() {
  try {
    // Platform badges
    const platformBadges = [
      {
        name: 'Staff',
        description: 'NEXUS team member',
        icon: '🛡️',
        type: 'PLATFORM',
      },
      {
        name: 'Verified',
        description: 'Verified account',
        icon: '✓',
        type: 'PLATFORM',
      },
      {
        name: 'Partner',
        description: 'NEXUS partner',
        icon: '🤝',
        type: 'PLATFORM',
      },
    ];

    // Achievement badges
    const achievementBadges = [
      {
        name: 'First Message',
        description: 'Sent your first message',
        icon: '💬',
        type: 'ACHIEVEMENT',
      },
      {
        name: 'Chatty',
        description: 'Sent 100 messages',
        icon: '🗨️',
        type: 'ACHIEVEMENT',
      },
      {
        name: 'Server Creator',
        description: 'Created your first server',
        icon: '🏰',
        type: 'ACHIEVEMENT',
      },
      {
        name: 'Social Butterfly',
        description: 'Made 10 friends',
        icon: '🦋',
        type: 'ACHIEVEMENT',
      },
      {
        name: 'Early Adopter',
        description: 'Account older than 30 days',
        icon: '🌟',
        type: 'ACHIEVEMENT',
      },
    ];

    const allBadges = [...platformBadges, ...achievementBadges];

    for (const badge of allBadges) {
      const existing = await prisma.badges.findFirst({
        where: { name: badge.name },
      });

      if (existing) {
        await prisma.badges.update({
          where: { id: existing.id },
          data: badge,
        });
      } else {
        await prisma.badges.create({
          data: badge,
        });
      }
    }

    logger.info('Badges seeded successfully');
    console.log('✓ Badges seeded successfully');
  } catch (error) {
    logger.error('Failed to seed badges', { error });
    console.error('✗ Failed to seed badges:', error);
    throw error;
  }
}

seedBadges()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
