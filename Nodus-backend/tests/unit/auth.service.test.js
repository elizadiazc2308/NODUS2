import prisma from '../../src/config/db.js'
import * as authService from '../../src/modules/auth/service.js'

jest.mock('../../src/config/db.js', () => ({
  usuarios: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
  refresh_tokens: { create: jest.fn(), updateMany: jest.fn(), findFirst: jest.fn() },
}))

describe('Unit - Auth Service', () => {
  beforeEach(() => jest.clearAllMocks())

  test('login throws on invalid user', async () => {
    prisma.usuarios.findUnique.mockResolvedValue(null)
    await expect(authService.login({ email: 'x@x.com', password: 'a' })).rejects.toThrow()
  })
})
