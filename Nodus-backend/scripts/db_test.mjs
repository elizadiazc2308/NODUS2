import prisma from '../src/config/db.js';

(async () => {
  try {
    const result = await prisma.$queryRaw`SELECT 1`;
    console.log('OK', result);
  } catch (error) {
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
})();
