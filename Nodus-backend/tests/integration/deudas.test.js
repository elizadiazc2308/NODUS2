const request = require('supertest');
const app = require('../../src/app.js').default;
const { testUsuarios, testDeudas } = require('../fixtures/usuarios.js');
const { limpiarBaseDatos } = require('../utils/testHelper.js');

describe('Deudas Integration Tests', () => {
  let accessToken;
  let usuarioId;

  beforeEach(async () => {
    await limpiarBaseDatos();

    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({
        email: testUsuarios.usuario1.email,
        password: testUsuarios.usuario1.password,
        nombre: testUsuarios.usuario1.nombre,
      });

    accessToken = registerRes.body.data.accessToken;
    usuarioId = registerRes.body.data.usuario.id;
  });

  // ============= CREATE DEUDA =============
  describe('POST /api/deudas', () => {
    test('Debe crear deuda correctamente', async () => {
      const res = await request(app)
        .post('/api/deudas')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          concepto: testDeudas.deuda1.concepto,
          monto: testDeudas.deuda1.monto,
          estado: testDeudas.deuda1.estado,
          tipo: testDeudas.deuda1.tipo,
          notas: testDeudas.deuda1.notas,
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data.concepto).toBe(testDeudas.deuda1.concepto);
      expect(res.body.data.estado).toBe(testDeudas.deuda1.estado);
    });

    test('No debe crear deuda sin concepto', async () => {
      const res = await request(app)
        .post('/api/deudas')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          monto: testDeudas.deuda1.monto,
          estado: testDeudas.deuda1.estado,
          tipo: testDeudas.deuda1.tipo,
        });

      expect(res.statusCode).toBe(400);
    });

    test('No debe crear deuda sin monto', async () => {
      const res = await request(app)
        .post('/api/deudas')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          concepto: testDeudas.deuda1.concepto,
          estado: testDeudas.deuda1.estado,
          tipo: testDeudas.deuda1.tipo,
        });

      expect(res.statusCode).toBe(400);
    });

    test('No debe crear deuda sin autenticación', async () => {
      const res = await request(app)
        .post('/api/deudas')
        .send({
          concepto: testDeudas.deuda1.concepto,
          monto: testDeudas.deuda1.monto,
          estado: testDeudas.deuda1.estado,
          tipo: testDeudas.deuda1.tipo,
        });

      expect(res.statusCode).toBe(401);
    });
  });

  // ============= GET DEUDAS =============
  describe('GET /api/deudas', () => {
    test('Debe obtener lista de deudas vacía', async () => {
      const res = await request(app)
        .get('/api/deudas')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    test('Debe obtener lista de deudas del usuario', async () => {
      // Crear deudas
      await request(app)
        .post('/api/deudas')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          concepto: testDeudas.deuda1.concepto,
          monto: testDeudas.deuda1.monto,
          estado: testDeudas.deuda1.estado,
          tipo: testDeudas.deuda1.tipo,
        });

      await request(app)
        .post('/api/deudas')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          concepto: testDeudas.deuda2.concepto,
          monto: testDeudas.deuda2.monto,
          estado: testDeudas.deuda2.estado,
          tipo: testDeudas.deuda2.tipo,
        });

      const res = await request(app)
        .get('/api/deudas')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.length).toBe(2);
    });
  });

  // ============= GET DEUDA BY ID =============
  describe('GET /api/deudas/:id', () => {
    let deudaId;

    beforeEach(async () => {
      const deudaRes = await request(app)
        .post('/api/deudas')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          concepto: testDeudas.deuda1.concepto,
          monto: testDeudas.deuda1.monto,
          estado: testDeudas.deuda1.estado,
          tipo: testDeudas.deuda1.tipo,
        });

      deudaId = deudaRes.body.data.id;
    });

    test('Debe obtener deuda por ID', async () => {
      const res = await request(app)
        .get(`/api/deudas/${deudaId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.id).toBe(deudaId);
    });

    test('No debe obtener deuda inexistente', async () => {
      const res = await request(app)
        .get('/api/deudas/99999')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(404);
    });
  });

  // ============= UPDATE DEUDA =============
  describe('PUT /api/deudas/:id', () => {
    let deudaId;

    beforeEach(async () => {
      const deudaRes = await request(app)
        .post('/api/deudas')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          concepto: testDeudas.deuda1.concepto,
          monto: testDeudas.deuda1.monto,
          estado: testDeudas.deuda1.estado,
          tipo: testDeudas.deuda1.tipo,
        });

      deudaId = deudaRes.body.data.id;
    });

    test('Debe actualizar deuda correctamente', async () => {
      const res = await request(app)
        .put(`/api/deudas/${deudaId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          estado: 'Pagada',
          notas: 'Pagada en efectivo',
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.estado).toBe('Pagada');
    });

    test('Debe cambiar estado de Pendiente a Pagada', async () => {
      const res = await request(app)
        .put(`/api/deudas/${deudaId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          estado: 'Pagada',
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.estado).toBe('Pagada');
    });

    test('No debe actualizar deuda inexistente', async () => {
      const res = await request(app)
        .put('/api/deudas/99999')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          estado: 'Pagada',
        });

      expect(res.statusCode).toBe(404);
    });
  });

  // ============= DELETE DEUDA =============
  describe('DELETE /api/deudas/:id', () => {
    let deudaId;

    beforeEach(async () => {
      const deudaRes = await request(app)
        .post('/api/deudas')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          concepto: testDeudas.deuda1.concepto,
          monto: testDeudas.deuda1.monto,
          estado: testDeudas.deuda1.estado,
          tipo: testDeudas.deuda1.tipo,
        });

      deudaId = deudaRes.body.data.id;
    });

    test('Debe eliminar deuda correctamente', async () => {
      const res = await request(app)
        .delete(`/api/deudas/${deudaId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(200);
    });

    test('No debe eliminar deuda inexistente', async () => {
      const res = await request(app)
        .delete('/api/deudas/99999')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(404);
    });
  });
});
