const request = require('supertest');
const app = require('../../src/app.js').default;
const prisma = require('../../src/config/db.js').default;
const bcryptjs = require('bcryptjs');
const { testUsuarios, testCuentas } = require('../fixtures/usuarios.js');
const { limpiarBaseDatos, generarToken, crearUsuarioTest, crearCuentaTest } = require('../utils/testHelper.js');

describe('Cuentas Integration Tests', () => {
  let accessToken;
  let usuarioId;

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
  });

  // ============= GET CUENTAS =============
  describe('GET /api/cuentas', () => {
    test('Debe obtener lista de cuentas vacía sin autenticación no debe permitirse', async () => {
      const res = await request(app)
        .get('/api/cuentas');

      expect(res.statusCode).toBe(401);
    });

    test('Debe obtener lista de cuentas vacía para nuevo usuario', async () => {
      const res = await request(app)
        .get('/api/cuentas')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBe(0);
    });

    test('Debe obtener lista de cuentas del usuario', async () => {
      // Crear cuentas
      await crearCuentaTest(usuarioId, testCuentas.cuenta1);
      await crearCuentaTest(usuarioId, testCuentas.cuenta2);

      const res = await request(app)
        .get('/api/cuentas')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.length).toBe(2);
      expect(res.body.data[0]).toHaveProperty('nombre');
      expect(res.body.data[0]).toHaveProperty('saldo_actual');
    });
  });

  // ============= CREATE CUENTA =============
  describe('POST /api/cuentas', () => {
    test('Debe crear una cuenta correctamente', async () => {
      const res = await request(app)
        .post('/api/cuentas')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          nombre: testCuentas.cuenta1.nombre,
          tipo: testCuentas.cuenta1.tipo,
          moneda: testCuentas.cuenta1.moneda,
          saldo_inicial: testCuentas.cuenta1.saldo_inicial,
          color: testCuentas.cuenta1.color,
          icono: testCuentas.cuenta1.icono,
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data.nombre).toBe(testCuentas.cuenta1.nombre);
      expect(res.body.data.usuario_id).toBe(usuarioId);
    });

    test('No debe crear cuenta sin nombre', async () => {
      const res = await request(app)
        .post('/api/cuentas')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          tipo: testCuentas.cuenta1.tipo,
          moneda: testCuentas.cuenta1.moneda,
          saldo_inicial: testCuentas.cuenta1.saldo_inicial,
        });

      expect(res.statusCode).toBe(400);
    });

    test('No debe crear cuenta sin autenticación', async () => {
      const res = await request(app)
        .post('/api/cuentas')
        .send({
          nombre: testCuentas.cuenta1.nombre,
          tipo: testCuentas.cuenta1.tipo,
          moneda: testCuentas.cuenta1.moneda,
          saldo_inicial: testCuentas.cuenta1.saldo_inicial,
        });

      expect(res.statusCode).toBe(401);
    });

    test('Debe crear cuenta con valores por defecto', async () => {
      const res = await request(app)
        .post('/api/cuentas')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          nombre: 'Cuenta Simple',
          tipo: 'Debito',
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.data.moneda).toBe('COP');
      expect(res.body.data.saldo_inicial).toBe(0);
    });
  });

  // ============= GET CUENTA BY ID =============
  describe('GET /api/cuentas/:id', () => {
    let cuentaId;

    beforeEach(async () => {
      const cuenta = await crearCuentaTest(usuarioId, testCuentas.cuenta1);
      cuentaId = cuenta.id;
    });

    test('Debe obtener cuenta por ID', async () => {
      const res = await request(app)
        .get(`/api/cuentas/${cuentaId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.id).toBe(cuentaId);
      expect(res.body.data.nombre).toBe(testCuentas.cuenta1.nombre);
    });

    test('No debe obtener cuenta de otro usuario', async () => {
      // Crear otro usuario
      const otroUsuario = await crearUsuarioTest({
        email: testUsuarios.usuario2.email,
        password_hash: await bcryptjs.hash(testUsuarios.usuario2.password, 10),
        nombre: testUsuarios.usuario2.nombre,
      });

      // Intentar acceder a cuenta del primer usuario
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUsuarios.usuario2.email,
          password: testUsuarios.usuario2.password,
        });

      const res = await request(app)
        .get(`/api/cuentas/${cuentaId}`)
        .set('Authorization', `Bearer ${loginRes.body.data.accessToken}`);

      expect(res.statusCode).toBe(404);
    });

    test('No debe obtener cuenta inexistente', async () => {
      const res = await request(app)
        .get('/api/cuentas/99999')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(404);
    });
  });

  // ============= UPDATE CUENTA =============
  describe('PUT /api/cuentas/:id', () => {
    let cuentaId;

    beforeEach(async () => {
      const cuenta = await crearCuentaTest(usuarioId, testCuentas.cuenta1);
      cuentaId = cuenta.id;
    });

    test('Debe actualizar cuenta correctamente', async () => {
      const res = await request(app)
        .put(`/api/cuentas/${cuentaId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          nombre: 'Nombre Actualizado',
          color: '#00FF00',
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.nombre).toBe('Nombre Actualizado');
      expect(res.body.data.color).toBe('#00FF00');
    });

    test('No debe actualizar cuenta sin autenticación', async () => {
      const res = await request(app)
        .put(`/api/cuentas/${cuentaId}`)
        .send({
          nombre: 'Nombre Actualizado',
        });

      expect(res.statusCode).toBe(401);
    });

    test('No debe actualizar cuenta inexistente', async () => {
      const res = await request(app)
        .put('/api/cuentas/99999')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          nombre: 'Nombre',
        });

      expect(res.statusCode).toBe(404);
    });
  });

  // ============= DELETE CUENTA =============
  describe('DELETE /api/cuentas/:id', () => {
    let cuentaId;

    beforeEach(async () => {
      const cuenta = await crearCuentaTest(usuarioId, testCuentas.cuenta1);
      cuentaId = cuenta.id;
    });

    test('Debe eliminar cuenta correctamente', async () => {
      const res = await request(app)
        .delete(`/api/cuentas/${cuentaId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(200);

      // Verificar que fue eliminada
      const getRes = await request(app)
        .get(`/api/cuentas/${cuentaId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(getRes.statusCode).toBe(404);
    });

    test('No debe eliminar cuenta sin autenticación', async () => {
      const res = await request(app)
        .delete(`/api/cuentas/${cuentaId}`);

      expect(res.statusCode).toBe(401);
    });

    test('No debe eliminar cuenta inexistente', async () => {
      const res = await request(app)
        .delete('/api/cuentas/99999')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(404);
    });
  });
});
