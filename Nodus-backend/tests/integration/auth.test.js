const request = require('supertest');
const app = require('../../src/app.js').default;
const prisma = require('../../src/config/db.js').default;
const bcryptjs = require('bcryptjs');
const { testUsuarios } = require('../fixtures/usuarios.js');
const { limpiarBaseDatos, generarToken, crearUsuarioTest } = require('../utils/testHelper.js');

describe('Auth Integration Tests', () => {
  beforeEach(async () => {
    await limpiarBaseDatos();
  });

  // ============= REGISTER =============
  describe('POST /api/auth/register', () => {
    test('Debe registrar un usuario correctamente', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: testUsuarios.usuario1.email,
          password: testUsuarios.usuario1.password,
          nombre: testUsuarios.usuario1.nombre,
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.data).toHaveProperty('accessToken');
      expect(res.body.data).toHaveProperty('refreshToken');
      expect(res.body.data).toHaveProperty('usuario');
      expect(res.body.data.usuario.email).toBe(testUsuarios.usuario1.email);
    });

    test('No debe registrar usuario sin email', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          password: testUsuarios.usuario1.password,
          nombre: testUsuarios.usuario1.nombre,
        });

      expect(res.statusCode).toBe(400);
    });

    test('No debe registrar usuario sin password', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: testUsuarios.usuario1.email,
          nombre: testUsuarios.usuario1.nombre,
        });

      expect(res.statusCode).toBe(400);
    });

    test('No debe registrar usuario con email duplicado', async () => {
      // Crear primer usuario
      await request(app)
        .post('/api/auth/register')
        .send({
          email: testUsuarios.usuario1.email,
          password: testUsuarios.usuario1.password,
          nombre: testUsuarios.usuario1.nombre,
        });

      // Intentar crear usuario con mismo email
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: testUsuarios.usuario1.email,
          password: 'OtroPassword123!',
          nombre: 'Otro Usuario',
        });

      expect(res.statusCode).toBe(400);
    });

    test('No debe registrar usuario con password muy débil', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: testUsuarios.usuario1.email,
          password: '123',
          nombre: testUsuarios.usuario1.nombre,
        });

      expect(res.statusCode).toBe(400);
    });
  });

  // ============= LOGIN =============
  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      // Crear usuario de prueba
      await request(app)
        .post('/api/auth/register')
        .send({
          email: testUsuarios.usuario1.email,
          password: testUsuarios.usuario1.password,
          nombre: testUsuarios.usuario1.nombre,
        });
    });

    test('Debe hacer login correctamente', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUsuarios.usuario1.email,
          password: testUsuarios.usuario1.password,
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.data).toHaveProperty('accessToken');
      expect(res.body.data).toHaveProperty('refreshToken');
      expect(res.body.data.usuario.email).toBe(testUsuarios.usuario1.email);
    });

    test('No debe hacer login con email incorrecto', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'noxistente@test.com',
          password: testUsuarios.usuario1.password,
        });

      expect(res.statusCode).toBe(401);
    });

    test('No debe hacer login con password incorrecto', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUsuarios.usuario1.email,
          password: 'PasswordIncorrecto123!',
        });

      expect(res.statusCode).toBe(401);
    });

    test('No debe hacer login sin email', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          password: testUsuarios.usuario1.password,
        });

      expect(res.statusCode).toBe(400);
    });

    test('No debe hacer login sin password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUsuarios.usuario1.email,
        });

      expect(res.statusCode).toBe(400);
    });
  });

  // ============= REFRESH TOKEN =============
  describe('POST /api/auth/refresh', () => {
    let refreshToken;

    beforeEach(async () => {
      // Registrar usuario
      const registerRes = await request(app)
        .post('/api/auth/register')
        .send({
          email: testUsuarios.usuario1.email,
          password: testUsuarios.usuario1.password,
          nombre: testUsuarios.usuario1.nombre,
        });

      refreshToken = registerRes.body.data.refreshToken;
    });

    test('Debe renovar token correctamente', async () => {
      const res = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken });

      expect(res.statusCode).toBe(200);
      expect(res.body.data).toHaveProperty('accessToken');
    });

    test('No debe renovar token con refresh token inválido', async () => {
      const res = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken: 'token_invalido' });

      expect(res.statusCode).toBe(401);
    });

    test('No debe renovar token sin refresh token', async () => {
      const res = await request(app)
        .post('/api/auth/refresh')
        .send({});

      expect(res.statusCode).toBe(400);
    });
  });

  // ============= LOGOUT =============
  describe('POST /api/auth/logout', () => {
    let refreshToken;

    beforeEach(async () => {
      const registerRes = await request(app)
        .post('/api/auth/register')
        .send({
          email: testUsuarios.usuario1.email,
          password: testUsuarios.usuario1.password,
          nombre: testUsuarios.usuario1.nombre,
        });

      refreshToken = registerRes.body.data.refreshToken;
    });

    test('Debe hacer logout correctamente', async () => {
      const res = await request(app)
        .post('/api/auth/logout')
        .send({ refreshToken });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.message).toBe('Sesión cerrada');
    });

    test('No debe logout sin refresh token', async () => {
      const res = await request(app)
        .post('/api/auth/logout')
        .send({});

      expect(res.statusCode).toBe(400);
    });
  });

  // ============= HEALTH CHECK =============
  describe('GET /api/health', () => {
    test('Debe retornar estado de salud', async () => {
      const res = await request(app)
        .get('/api/health');

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('status');
      expect(res.body).toHaveProperty('db');
    });
  });
});
