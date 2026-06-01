import request from 'supertest'
import app from '../../src/app.js'
import prisma from '../../src/config/db.js'

const testUser = { nombre: 'Testing', email: 'test_integration@example.com', password: 'password123' }

describe('Integration - Auth', () => {
  let createdUserId = null

  afterAll(async () => {
    // clean up created user and tokens
    if (createdUserId) {
      await prisma.refresh_tokens.deleteMany({ where: { usuario_id: createdUserId } })
      await prisma.usuarios.delete({ where: { id: createdUserId } })
    }
  })

  test('POST /api/auth/register -> creates user', async () => {
    const res = await request(app).post('/api/auth/register').send(testUser)
    expect([200,201]).toContain(res.status)
    expect(res.body.data).toHaveProperty('access_token')
    expect(res.body.data).toHaveProperty('refresh_token')

    // find created user id
    const u = await prisma.usuarios.findUnique({ where: { email: testUser.email } })
    expect(u).not.toBeNull()
    createdUserId = u.id
  })

  test('POST /api/auth/login -> returns tokens', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: testUser.email, password: testUser.password })
    expect(res.status).toBe(200)
    expect(res.body.data).toHaveProperty('access_token')
    expect(res.body.data).toHaveProperty('refresh_token')
  })
})
