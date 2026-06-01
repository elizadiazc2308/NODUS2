const request = require('supertest');
const app = require('../../src/app.js').default;
const { testUsuarios, testContactos } = require('../fixtures/usuarios.js');
const { limpiarBaseDatos } = require('../utils/testHelper.js');

describe('Contactos Integration Tests', () => {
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

  // ============= CREATE CONTACTO =============
  describe('POST /api/contactos', () => {
    test('Debe crear contacto correctamente', async () => {
      const res = await request(app)
        .post('/api/contactos')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          nombre: testContactos.contacto1.nombre,
          email: testContactos.contacto1.email,
          telefono: testContactos.contacto1.telefono,
          tipo: testContactos.contacto1.tipo,
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data.nombre).toBe(testContactos.contacto1.nombre);
      expect(res.body.data.email).toBe(testContactos.contacto1.email);
    });

    test('No debe crear contacto sin nombre', async () => {
      const res = await request(app)
        .post('/api/contactos')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          email: testContactos.contacto1.email,
          telefono: testContactos.contacto1.telefono,
          tipo: testContactos.contacto1.tipo,
        });

      expect(res.statusCode).toBe(400);
    });

    test('No debe crear contacto sin autenticación', async () => {
      const res = await request(app)
        .post('/api/contactos')
        .send({
          nombre: testContactos.contacto1.nombre,
          email: testContactos.contacto1.email,
          telefono: testContactos.contacto1.telefono,
        });

      expect(res.statusCode).toBe(401);
    });

    test('Debe crear contacto sin email (solo nombre)', async () => {
      const res = await request(app)
        .post('/api/contactos')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          nombre: 'Contacto sin email',
          telefono: '+573001234567',
          tipo: 'Amigo',
        });

      expect(res.statusCode).toBe(201);
    });
  });

  // ============= GET CONTACTOS =============
  describe('GET /api/contactos', () => {
    test('Debe obtener lista de contactos vacía', async () => {
      const res = await request(app)
        .get('/api/contactos')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBe(0);
    });

    test('Debe obtener lista de contactos del usuario', async () => {
      // Crear contactos
      await request(app)
        .post('/api/contactos')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          nombre: testContactos.contacto1.nombre,
          email: testContactos.contacto1.email,
          telefono: testContactos.contacto1.telefono,
          tipo: testContactos.contacto1.tipo,
        });

      await request(app)
        .post('/api/contactos')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          nombre: testContactos.contacto2.nombre,
          email: testContactos.contacto2.email,
          telefono: testContactos.contacto2.telefono,
          tipo: testContactos.contacto2.tipo,
        });

      const res = await request(app)
        .get('/api/contactos')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.length).toBe(2);
    });

    test('No debe obtener contactos sin autenticación', async () => {
      const res = await request(app)
        .get('/api/contactos');

      expect(res.statusCode).toBe(401);
    });
  });

  // ============= GET CONTACTO BY ID =============
  describe('GET /api/contactos/:id', () => {
    let contactoId;

    beforeEach(async () => {
      const contactoRes = await request(app)
        .post('/api/contactos')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          nombre: testContactos.contacto1.nombre,
          email: testContactos.contacto1.email,
          telefono: testContactos.contacto1.telefono,
          tipo: testContactos.contacto1.tipo,
        });

      contactoId = contactoRes.body.data.id;
    });

    test('Debe obtener contacto por ID', async () => {
      const res = await request(app)
        .get(`/api/contactos/${contactoId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.id).toBe(contactoId);
      expect(res.body.data.nombre).toBe(testContactos.contacto1.nombre);
    });

    test('No debe obtener contacto inexistente', async () => {
      const res = await request(app)
        .get('/api/contactos/99999')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(404);
    });
  });

  // ============= UPDATE CONTACTO =============
  describe('PUT /api/contactos/:id', () => {
    let contactoId;

    beforeEach(async () => {
      const contactoRes = await request(app)
        .post('/api/contactos')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          nombre: testContactos.contacto1.nombre,
          email: testContactos.contacto1.email,
          telefono: testContactos.contacto1.telefono,
          tipo: testContactos.contacto1.tipo,
        });

      contactoId = contactoRes.body.data.id;
    });

    test('Debe actualizar contacto correctamente', async () => {
      const res = await request(app)
        .put(`/api/contactos/${contactoId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          nombre: 'Juan Pérez Actualizado',
          tipo: 'Familia',
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.nombre).toBe('Juan Pérez Actualizado');
      expect(res.body.data.tipo).toBe('Familia');
    });

    test('No debe actualizar contacto inexistente', async () => {
      const res = await request(app)
        .put('/api/contactos/99999')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          nombre: 'Nombre',
        });

      expect(res.statusCode).toBe(404);
    });

    test('No debe actualizar contacto sin autenticación', async () => {
      const res = await request(app)
        .put(`/api/contactos/${contactoId}`)
        .send({
          nombre: 'Nombre actualizado',
        });

      expect(res.statusCode).toBe(401);
    });
  });

  // ============= DELETE CONTACTO =============
  describe('DELETE /api/contactos/:id', () => {
    let contactoId;

    beforeEach(async () => {
      const contactoRes = await request(app)
        .post('/api/contactos')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          nombre: testContactos.contacto1.nombre,
          email: testContactos.contacto1.email,
          telefono: testContactos.contacto1.telefono,
          tipo: testContactos.contacto1.tipo,
        });

      contactoId = contactoRes.body.data.id;
    });

    test('Debe eliminar contacto correctamente', async () => {
      const res = await request(app)
        .delete(`/api/contactos/${contactoId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(200);

      // Verificar que fue eliminado
      const getRes = await request(app)
        .get(`/api/contactos/${contactoId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(getRes.statusCode).toBe(404);
    });

    test('No debe eliminar contacto inexistente', async () => {
      const res = await request(app)
        .delete('/api/contactos/99999')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(404);
    });

    test('No debe eliminar contacto sin autenticación', async () => {
      const res = await request(app)
        .delete(`/api/contactos/${contactoId}`);

      expect(res.statusCode).toBe(401);
    });
  });
});
