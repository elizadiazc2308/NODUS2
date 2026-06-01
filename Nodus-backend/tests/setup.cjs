require('dotenv').config({ path: '.env.test' })

// Aumentar timeout para pruebas
jest.setTimeout(30000)

// Limpiar todas las conexiones después de las pruebas
afterAll(async () => {
  try {
    const dbModule = require('../src/config/db.js')
    const prisma = dbModule.default || dbModule
    if (prisma && typeof prisma.$disconnect === 'function') {
      await prisma.$disconnect()
    }
  } catch (err) {
    console.error('Error desconectando Prisma:', err)
  }
})
