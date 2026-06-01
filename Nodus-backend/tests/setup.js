import { config } from 'dotenv'
import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
config({ path: resolve(__dirname, '../.env.test') })

// Aumentar timeout para pruebas
jest.setTimeout(30000)

// Limpiar todas las conexiones después de las pruebas
afterAll(async () => {
  try {
    const prisma = (await import('../src/config/db.js')).default
    await prisma.$disconnect()
  } catch (err) {
    console.error('Error desconectando Prisma:', err)
  }
})

