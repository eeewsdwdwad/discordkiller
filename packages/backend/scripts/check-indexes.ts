import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkIndexes() {
  console.log('Checking database indexes...\n');

  try {
    const indexes = await prisma.$queryRaw<any[]>`
      SELECT
        schemaname,
        tablename,
        indexname,
        indexdef
      FROM pg_indexes
      WHERE schemaname = 'public'
      ORDER BY tablename, indexname;
    `;

    console.log(`Found ${indexes.length} indexes:\n`);

    let currentTable = '';
    for (const index of indexes) {
      if (index.tablename !== currentTable) {
        currentTable = index.tablename;
        console.log(`\n📊 Table: ${currentTable}`);
      }
      console.log(`  - ${index.indexname}`);
    }

    console.log('\n✅ Index check complete');
  } catch (error) {
    console.error('❌ Error checking indexes:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

checkIndexes();
