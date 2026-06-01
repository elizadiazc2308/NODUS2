import request from 'supertest'
import app from '../../src/app.js'

describe('Integration - Health', () => {
  test('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health')
    expect(res.status).toBe(200)
    expect(res.body.status).toBe('ok')
    expect(res.body.db).toBeDefined()
  })
})
