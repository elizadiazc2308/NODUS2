const request = require('supertest');
const app = require('../../src/app.js').default;
const { testUsuarios, testCuentas, testCategorias, testTransacciones } = require('../fixtures/usuarios.js');
const { limpiarBaseDatos, crearCuentaTest, crearCategoriaTest } = require('../utils/testHelper.js');

describe('Transacciones Integration Tests', () => {
  let accessToken;
  let usuarioId;
  let cuentaId;
  let categoriaId;

  beforeEach(async () => {
    await limpiarBaseDatos();

    // Registrar usuario
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({
        email: testUsuarios.usuario1.email,
        password: testUsuarios.usuario1.password,
        nombre: testUsuarios.usuario1.nombre,
      });

    accessToken = registerRes.body.data.accessToken;
    usuarioId = registerRes.body.data.usuario.id;

    // Crear cuenta
    const cuentaRes = await crearCuentaTest(usuarioId, testCuentas.cuenta1);
    cuentaId = cuentaRes.id;

    // Crear categoría
    const categoriaRes = await crearCategoriaTest(usuarioId, testCategorias.gasto);
    categoriaId = categoriaRes.id;
  });

  // ============= CREATE TRANSACCIÓN =============
  describe('POST /api/transacciones', () => {
    test('Debe crear transacción correctamente', async () => {
      const res = await request(app)
        .post('/api/transacciones')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          cuenta_origen_id: cuentaId,
          categoria_id: categoriaId,
          descripcion: testTransacciones.transaccion1.descripcion,
          monto: testTransacciones.transaccion1.monto,
          tipo: testTransacciones.transaccion1.tipo,
          metodo_pago: testTransacciones.transaccion1.metodo_pago,
          notas: testTransacciones.transaccion1.notas,
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data.descripcion).toBe(testTransacciones.transaccion1.descripcion);
      expect(res.body.data.monto).toBe(testTransacciones.transaccion1.monto.toString());
    });

    test('No debe crear transacción sin cuenta origen', async () => {
      const res = await request(app)
        .post('/api/transacciones')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          categoria_id: categoriaId,
          descripcion: testTransacciones.transaccion1.descripcion,
          monto: testTransacciones.transaccion1.monto,
          tipo: testTransacciones.transaccion1.tipo,
        });

      expect(res.statusCode).toBe(400);
    });

    test('No debe crear transacción sin monto', async () => {
      const res = await request(app)
        .post('/api/transacciones')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          cuenta_origen_id: cuentaId,
          categoria_id: categoriaId,
          descripcion: testTransacciones.transaccion1.descripcion,
          tipo: testTransacciones.transaccion1.tipo,
        });

      expect(res.statusCode).toBe(400);
    });

    test('No debe crear transacción con monto negativo', async () => {
      const res = await request(app)
        .post('/api/transacciones')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          cuenta_origen_id: cuentaId,
          categoria_id: categoriaId,
          descripcion: testTransacciones.transaccion1.descripcion,
          monto: -150000,
          tipo: testTransacciones.transaccion1.tipo,
        });

      expect(res.statusCode).toBe(400);
    });

    test('No debe crear transacción sin autenticación', async () => {
      const res = await request(app)
        .post('/api/transacciones')
        .send({
          cuenta_origen_id: cuentaId,
          categoria_id: categoriaId,
          descripcion: testTransacciones.transaccion1.descripcion,
          monto: testTransacciones.transaccion1.monto,
          tipo: testTransacciones.transaccion1.tipo,
        });

      expect(res.statusCode).toBe(401);
    });
  });

  // ============= GET TRANSACCIONES =============
  describe('GET /api/transacciones', () => {
    test('Debe obtener lista de transacciones vacía', async () => {
      const res = await request(app)
        .get('/api/transacciones')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    test('Debe obtener lista de transacciones paginada', async () => {
      // Crear varias transacciones
      for (let i = 0; i < 3; i++) {
        await request(app)
          .post('/api/transacciones')
          .set('Authorization', `Bearer ${accessToken}`)
          .send({
            cuenta_origen_id: cuentaId,
            categoria_id: categoriaId,
            descripcion: `Transacción ${i + 1}`,
            monto: 50000 + i * 10000,
            tipo: 'Gasto',
            metodo_pago: 'Efectivo',
          });
      }

      const res = await request(app)
        .get('/api/transacciones?page=1&limit=10')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
    });
  });

  // ============= GET TRANSACCIÓN BY ID =============
  describe('GET /api/transacciones/:id', () => {
    let transaccionId;

    beforeEach(async () => {
      const transaccionRes = await request(app)
        .post('/api/transacciones')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          cuenta_origen_id: cuentaId,
          categoria_id: categoriaId,
          descripcion: testTransacciones.transaccion1.descripcion,
          monto: testTransacciones.transaccion1.monto,
          tipo: testTransacciones.transaccion1.tipo,
          metodo_pago: testTransacciones.transaccion1.metodo_pago,
        });

      transaccionId = transaccionRes.body.data.id;
    });

    test('Debe obtener transacción por ID', async () => {
      const res = await request(app)
        .get(`/api/transacciones/${transaccionId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.id).toBe(transaccionId);
    });

    test('No debe obtener transacción inexistente', async () => {
      const res = await request(app)
        .get('/api/transacciones/99999')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(404);
    });
  });

  // ============= UPDATE TRANSACCIÓN =============
  describe('PUT /api/transacciones/:id', () => {
    let transaccionId;

    beforeEach(async () => {
      const transaccionRes = await request(app)
        .post('/api/transacciones')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          cuenta_origen_id: cuentaId,
          categoria_id: categoriaId,
          descripcion: testTransacciones.transaccion1.descripcion,
          monto: testTransacciones.transaccion1.monto,
          tipo: testTransacciones.transaccion1.tipo,
          metodo_pago: testTransacciones.transaccion1.metodo_pago,
        });

      transaccionId = transaccionRes.body.data.id;
    });

    test('Debe actualizar transacción correctamente', async () => {
      const res = await request(app)
        .put(`/api/transacciones/${transaccionId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          descripcion: 'Descripción actualizada',
          notas: 'Notas actualizadas',
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.descripcion).toBe('Descripción actualizada');
    });

    test('No debe actualizar transacción inexistente', async () => {
      const res = await request(app)
        .put('/api/transacciones/99999')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          descripcion: 'Descripción',
        });

      expect(res.statusCode).toBe(404);
    });
  });

  // ============= DELETE TRANSACCIÓN =============
  describe('DELETE /api/transacciones/:id', () => {
    let transaccionId;

    beforeEach(async () => {
      const transaccionRes = await request(app)
        .post('/api/transacciones')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          cuenta_origen_id: cuentaId,
          categoria_id: categoriaId,
          descripcion: testTransacciones.transaccion1.descripcion,
          monto: testTransacciones.transaccion1.monto,
          tipo: testTransacciones.transaccion1.tipo,
          metodo_pago: testTransacciones.transaccion1.metodo_pago,
        });

      transaccionId = transaccionRes.body.data.id;
    });

    test('Debe eliminar transacción correctamente', async () => {
      const res = await request(app)
        .delete(`/api/transacciones/${transaccionId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(200);
    });

    test('No debe eliminar transacción inexistente', async () => {
      const res = await request(app)
        .delete('/api/transacciones/99999')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(404);
    });
  });
});
