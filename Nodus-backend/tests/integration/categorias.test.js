const request = require('supertest');
const app = require('../../src/app.js').default;
const { testUsuarios, testCategorias } = require('../fixtures/usuarios.js');
const { limpiarBaseDatos, crearCategoriaTest } = require('../utils/testHelper.js');

describe('Categorías Integration Tests', () => {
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

  // ============= GET CATEGORÍAS =============
  describe('GET /api/categorias', () => {
    test('Debe obtener lista de categorías vacía', async () => {
      const res = await request(app)
        .get('/api/categorias')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    test('Debe obtener lista de categorías del usuario', async () => {
      await crearCategoriaTest(usuarioId, testCategorias.ingreso);
      await crearCategoriaTest(usuarioId, testCategorias.gasto);

      const res = await request(app)
        .get('/api/categorias')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.length).toBe(2);
    });

    test('No debe obtener categorías sin autenticación', async () => {
      const res = await request(app)
        .get('/api/categorias');

      expect(res.statusCode).toBe(401);
    });
  });

  // ============= CREATE CATEGORÍA =============
  describe('POST /api/categorias', () => {
    test('Debe crear categoría correctamente', async () => {
      const res = await request(app)
        .post('/api/categorias')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          nombre: testCategorias.ingreso.nombre,
          tipo: testCategorias.ingreso.tipo,
          color: testCategorias.ingreso.color,
          icono: testCategorias.ingreso.icono,
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data.nombre).toBe(testCategorias.ingreso.nombre);
    });

    test('Debe crear categoría con subcategoría padre', async () => {
      const categoriaPadre = await crearCategoriaTest(usuarioId, testCategorias.gasto);

      const res = await request(app)
        .post('/api/categorias')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          nombre: testCategorias.subcategoria.nombre,
          tipo: testCategorias.subcategoria.tipo,
          parent_id: categoriaPadre.id,
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.data.parent_id).toBe(categoriaPadre.id);
    });

    test('No debe crear categoría sin nombre', async () => {
      const res = await request(app)
        .post('/api/categorias')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          tipo: testCategorias.ingreso.tipo,
        });

      expect(res.statusCode).toBe(400);
    });

    test('No debe crear categoría sin tipo', async () => {
      const res = await request(app)
        .post('/api/categorias')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          nombre: testCategorias.ingreso.nombre,
        });

      expect(res.statusCode).toBe(400);
    });
  });

  // ============= GET CATEGORÍA BY ID =============
  describe('GET /api/categorias/:id', () => {
    let categoriaId;

    beforeEach(async () => {
      const categoria = await crearCategoriaTest(usuarioId, testCategorias.ingreso);
      categoriaId = categoria.id;
    });

    test('Debe obtener categoría por ID', async () => {
      const res = await request(app)
        .get(`/api/categorias/${categoriaId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.id).toBe(categoriaId);
      expect(res.body.data.nombre).toBe(testCategorias.ingreso.nombre);
    });

    test('No debe obtener categoría inexistente', async () => {
      const res = await request(app)
        .get('/api/categorias/99999')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(404);
    });
  });

  // ============= UPDATE CATEGORÍA =============
  describe('PUT /api/categorias/:id', () => {
    let categoriaId;

    beforeEach(async () => {
      const categoria = await crearCategoriaTest(usuarioId, testCategorias.ingreso);
      categoriaId = categoria.id;
    });

    test('Debe actualizar categoría correctamente', async () => {
      const res = await request(app)
        .put(`/api/categorias/${categoriaId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          nombre: 'Ingresos Actualizados',
          color: '#FF0000',
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.nombre).toBe('Ingresos Actualizados');
      expect(res.body.data.color).toBe('#FF0000');
    });

    test('No debe actualizar categoría inexistente', async () => {
      const res = await request(app)
        .put('/api/categorias/99999')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          nombre: 'Nombre',
        });

      expect(res.statusCode).toBe(404);
    });
  });

  // ============= DELETE CATEGORÍA =============
  describe('DELETE /api/categorias/:id', () => {
    let categoriaId;

    beforeEach(async () => {
      const categoria = await crearCategoriaTest(usuarioId, testCategorias.gasto);
      categoriaId = categoria.id;
    });

    test('Debe eliminar categoría correctamente', async () => {
      const res = await request(app)
        .delete(`/api/categorias/${categoriaId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(200);
    });

    test('No debe eliminar categoría inexistente', async () => {
      const res = await request(app)
        .delete('/api/categorias/99999')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.statusCode).toBe(404);
    });
  });
});
