const request = require('supertest');
const app = require('../../src/app.js').default;
const { testUsuarios, testCuentas, testCategorias, testTransacciones } = require('../fixtures/usuarios.js');
const { limpiarBaseDatos } = require('../utils/testHelper.js');

describe('Flujo Completo de Integración', () => {
  beforeEach(async () => {
    await limpiarBaseDatos();
  });

  test('Flujo completo: Registro -> Crear Cuenta -> Crear Categoría -> Crear Transacción', async () => {
    // 1. REGISTRO
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({
        email: testUsuarios.usuario1.email,
        password: testUsuarios.usuario1.password,
        nombre: testUsuarios.usuario1.nombre,
      });

    expect(registerRes.statusCode).toBe(201);
    const accessToken = registerRes.body.data.accessToken;
    const usuarioId = registerRes.body.data.usuario.id;

    // 2. CREAR CUENTA
    const cuentaRes = await request(app)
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

    expect(cuentaRes.statusCode).toBe(201);
    const cuentaId = cuentaRes.body.data.id;

    // 3. CREAR CATEGORÍA GASTO
    const categoriaRes = await request(app)
      .post('/api/categorias')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        nombre: testCategorias.gasto.nombre,
        tipo: testCategorias.gasto.tipo,
        color: testCategorias.gasto.color,
        icono: testCategorias.gasto.icono,
      });

    expect(categoriaRes.statusCode).toBe(201);
    const categoriaId = categoriaRes.body.data.id;

    // 4. CREAR TRANSACCIÓN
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
        notas: testTransacciones.transaccion1.notas,
      });

    expect(transaccionRes.statusCode).toBe(201);

    // 5. VERIFICAR SALDO ACTUALIZADO
    const cuentaVerifyRes = await request(app)
      .get(`/api/cuentas/${cuentaId}`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(cuentaVerifyRes.statusCode).toBe(200);
    expect(cuentaVerifyRes.body.data.saldo_actual).toBeLessThan(testCuentas.cuenta1.saldo_inicial);
  });

  test('Flujo: Login -> Obtener Cuentas -> Listar Transacciones', async () => {
    // 1. REGISTRAR USUARIO
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({
        email: testUsuarios.usuario1.email,
        password: testUsuarios.usuario1.password,
        nombre: testUsuarios.usuario1.nombre,
      });

    const usuarioId = registerRes.body.data.usuario.id;

    // 2. LOGOUT
    await request(app)
      .post('/api/auth/logout')
      .send({
        refreshToken: registerRes.body.data.refreshToken,
      });

    // 3. LOGIN
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: testUsuarios.usuario1.email,
        password: testUsuarios.usuario1.password,
      });

    expect(loginRes.statusCode).toBe(200);
    const accessToken = loginRes.body.data.accessToken;

    // 4. OBTENER CUENTAS
    const cuentasRes = await request(app)
      .get('/api/cuentas')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(cuentasRes.statusCode).toBe(200);
    expect(Array.isArray(cuentasRes.body.data)).toBe(true);
  });

  test('Flujo: Crear Contacto -> Obtener Contacto -> Eliminar Contacto', async () => {
    // 1. REGISTRO
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({
        email: testUsuarios.usuario1.email,
        password: testUsuarios.usuario1.password,
        nombre: testUsuarios.usuario1.nombre,
      });

    const accessToken = registerRes.body.data.accessToken;

    // 2. CREAR CONTACTO
    const contactoRes = await request(app)
      .post('/api/contactos')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        nombre: 'Juan Pérez',
        email: 'juan@example.com',
        telefono: '+573115551234',
        tipo: 'Amigo',
      });

    expect(contactoRes.statusCode).toBe(201);
    const contactoId = contactoRes.body.data.id;

    // 3. OBTENER CONTACTO
    const getRes = await request(app)
      .get(`/api/contactos/${contactoId}`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(getRes.statusCode).toBe(200);
    expect(getRes.body.data.nombre).toBe('Juan Pérez');

    // 4. ELIMINAR CONTACTO
    const deleteRes = await request(app)
      .delete(`/api/contactos/${contactoId}`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(deleteRes.statusCode).toBe(200);
  });

  test('Aislamiento de datos: Usuario no debe ver datos de otro usuario', async () => {
    // 1. Registrar USUARIO 1
    const user1Res = await request(app)
      .post('/api/auth/register')
      .send({
        email: testUsuarios.usuario1.email,
        password: testUsuarios.usuario1.password,
        nombre: testUsuarios.usuario1.nombre,
      });

    const token1 = user1Res.body.data.accessToken;

    // 2. Crear cuenta para USUARIO 1
    const cuenta1Res = await request(app)
      .post('/api/cuentas')
      .set('Authorization', `Bearer ${token1}`)
      .send({
        nombre: 'Cuenta Usuario 1',
        tipo: 'Debito',
        saldo_inicial: 1000000,
      });

    const cuentaId = cuenta1Res.body.data.id;

    // 3. Registrar USUARIO 2
    const user2Res = await request(app)
      .post('/api/auth/register')
      .send({
        email: testUsuarios.usuario2.email,
        password: testUsuarios.usuario2.password,
        nombre: testUsuarios.usuario2.nombre,
      });

    const token2 = user2Res.body.data.accessToken;

    // 4. USUARIO 2 intenta acceder a cuenta de USUARIO 1
    const res = await request(app)
      .get(`/api/cuentas/${cuentaId}`)
      .set('Authorization', `Bearer ${token2}`);

    expect(res.statusCode).toBe(404);
  });

  test('Flujo con múltiples cuentas y transacciones', async () => {
    // 1. REGISTRO
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({
        email: testUsuarios.usuario1.email,
        password: testUsuarios.usuario1.password,
        nombre: testUsuarios.usuario1.nombre,
      });

    const accessToken = registerRes.body.data.accessToken;

    // 2. CREAR DOS CUENTAS
    const cuenta1Res = await request(app)
      .post('/api/cuentas')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        nombre: 'Ahorros',
        tipo: 'Debito',
        saldo_inicial: 2000000,
      });

    const cuenta2Res = await request(app)
      .post('/api/cuentas')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        nombre: 'Tarjeta Crédito',
        tipo: 'Credito',
        cupo_total: 5000000,
      });

    const cuentaId1 = cuenta1Res.body.data.id;
    const cuentaId2 = cuenta2Res.body.data.id;

    // 3. LISTAR CUENTAS
    const cuentasRes = await request(app)
      .get('/api/cuentas')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(cuentasRes.statusCode).toBe(200);
    expect(cuentasRes.body.data.length).toBe(2);
  });
});
