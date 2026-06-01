import prisma from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { parsePagination, buildMeta } from '../../utils/pagination.js';

export async function getTransacciones(usuario_id, query) {
  const { page, limit, skip, take } = parsePagination(query);

  const where = { usuario_id };

  if (query.fecha_desde || query.fecha_hasta) {
    where.fecha = {};
    if (query.fecha_desde) where.fecha.gte = new Date(query.fecha_desde);
    if (query.fecha_hasta) where.fecha.lte = new Date(query.fecha_hasta);
  }
  if (query.tipo) where.tipo = query.tipo;
  if (query.categoria_id) where.categoria_id = parseInt(query.categoria_id);
  if (query.cuenta_id) {
    const id = parseInt(query.cuenta_id);
    where.OR = [{ cuenta_origen_id: id }, { cuenta_destino_id: id }];
  }

  const [total, items] = await Promise.all([
    prisma.transacciones.count({ where }),
    prisma.transacciones.findMany({
      where,
      orderBy: { fecha: 'desc' },
      skip,
      take,
      include: { categorias: true },
    }),
  ]);

  return { data: items, meta: buildMeta(total, page, limit) };
}

export async function createTransaccion(usuario_id, data) {
  const { fecha, ...rest } = data;
  return prisma.transacciones.create({
    data: {
      ...rest,
      usuario_id,
      ...(fecha && { fecha }),
    },
    include: { categorias: true },
  });
}

export async function getTransaccionById(id, usuario_id) {
  const tx = await prisma.transacciones.findFirst({
    where: { id, usuario_id },
    include: { categorias: true, contactos: true },
  });
  if (!tx) throw new AppError('Transacción no encontrada', 404);
  return tx;
}

export async function updateTransaccion(id, usuario_id, data) {
  await getTransaccionById(id, usuario_id);
  return prisma.transacciones.update({
    where: { id },
    data,
    include: { categorias: true },
  });
}

export async function deleteTransaccion(id, usuario_id) {
  await getTransaccionById(id, usuario_id);
  // Trigger fn_actualizar_saldo_cuenta revierte el saldo automáticamente
  await prisma.transacciones.delete({ where: { id } });
}
