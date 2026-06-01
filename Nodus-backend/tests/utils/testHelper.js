const jwt = require('jsonwebtoken');
const prisma = require('../../src/config/db.js').default;

const JWT_SECRET = process.env.JWT_SECRET || 'test_secret_key_for_testing_only';

async function limpiarBaseDatos() {
  try {
    // Eliminar en orden inverso de relaciones
    await prisma.refresh_tokens.deleteMany({});
    await prisma.transacciones.deleteMany({});
    await prisma.deudas.deleteMany({});
    await prisma.contactos.deleteMany({});
    await prisma.categorias.deleteMany({});
    await prisma.cuentas.deleteMany({});
    await prisma.ai_conversaciones.deleteMany({});
    await prisma.audit_log.deleteMany({});
    await prisma.usuarios.deleteMany({});
  } catch (error) {
    console.error('Error limpiando BD:', error);
  }
}

function generarToken(usuarioId, email, nombre) {
  return jwt.sign(
    { id: usuarioId, email, nombre },
    JWT_SECRET,
    { expiresIn: '1h' }
  );
}

async function crearUsuarioTest(userData) {
  return prisma.usuarios.create({
    data: {
      email: userData.email,
      password_hash: userData.password_hash,
      nombre: userData.nombre,
      telefono: userData.telefono,
      moneda_default: userData.moneda_default || 'COP',
      zona_horaria: userData.zona_horaria || 'America/Bogota',
      idioma: userData.idioma || 'es-CO',
    },
  });
}

async function crearCuentaTest(usuarioId, cuentaData) {
  return prisma.cuentas.create({
    data: {
      usuario_id: usuarioId,
      nombre: cuentaData.nombre,
      tipo: cuentaData.tipo,
      moneda: cuentaData.moneda || 'COP',
      saldo_inicial: cuentaData.saldo_inicial || 0,
      saldo_actual: cuentaData.saldo_actual || cuentaData.saldo_inicial || 0,
      cupo_total: cuentaData.cupo_total,
      color: cuentaData.color,
      icono: cuentaData.icono,
    },
  });
}

async function crearCategoriaTest(usuarioId, categoriaData) {
  return prisma.categorias.create({
    data: {
      usuario_id: usuarioId,
      nombre: categoriaData.nombre,
      tipo: categoriaData.tipo,
      color: categoriaData.color,
      icono: categoriaData.icono,
      parent_id: categoriaData.parent_id,
    },
  });
}

async function crearTransaccionTest(usuarioId, cuentaOrigenId, cuentaDestinoId, transaccionData) {
  return prisma.transacciones.create({
    data: {
      usuario_id: usuarioId,
      cuenta_origen_id: cuentaOrigenId,
      cuenta_destino_id: cuentaDestinoId,
      categoria_id: transaccionData.categoria_id,
      descripcion: transaccionData.descripcion,
      monto: transaccionData.monto,
      tipo: transaccionData.tipo,
      metodo_pago: transaccionData.metodo_pago,
      notas: transaccionData.notas,
      fecha_transaccion: transaccionData.fecha_transaccion || new Date(),
    },
  });
}

module.exports = {
  limpiarBaseDatos,
  generarToken,
  crearUsuarioTest,
  crearCuentaTest,
  crearCategoriaTest,
  crearTransaccionTest,
};
