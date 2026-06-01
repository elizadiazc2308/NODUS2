import prisma from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';

export async function getDeudas(usuario_id, query) {
  const where = { usuario_id };
  if (query.rol) where.rol = query.rol;
  if (query.estado) where.estado = query.estado;
  return prisma.deudas.findMany({
    where,
    orderBy: { created_at: 'desc' },
    include: { contactos: true },
  });
}

export async function createDeuda(usuario_id, data) {
  const { fecha_inicio, ...rest } = data;
  const deuda = await prisma.deudas.create({
    data: {
      ...rest,
      usuario_id,
      ...(fecha_inicio && { fecha_inicio }),
    },
  });

  if (deuda.num_cuotas && deuda.num_cuotas > 0) {
    await prisma.$executeRaw`SELECT sp_generar_plan_cuotas(${deuda.id}::integer)`;
  }

  return prisma.deudas.findUnique({
    where: { id: deuda.id },
    include: { contactos: true, cuotas: { orderBy: { numero_cuota: 'asc' } } },
  });
}

export async function getDeudaById(id, usuario_id) {
  const deuda = await prisma.deudas.findFirst({
    where: { id, usuario_id },
    include: {
      contactos: true,
      cuotas: { orderBy: { numero_cuota: 'asc' } },
    },
  });
  if (!deuda) throw new AppError('Deuda no encontrada', 404);

  try {
    const [resumen] = await prisma.$queryRaw`
      SELECT saldo_pendiente, total_cuotas, cuotas_pagadas, cuotas_vencidas, cuotas_pendientes
      FROM v_deudas_resumen WHERE id = ${id}
    `;
    return { ...deuda, resumen: resumen ?? null };
  } catch {
    return deuda;
  }
}

export async function updateDeuda(id, usuario_id, data) {
  await getDeudaById(id, usuario_id);
  return prisma.deudas.update({ where: { id }, data, include: { contactos: true } });
}

export async function registrarPago(deuda_id, usuario_id, data) {
  const deuda = await getDeudaById(deuda_id, usuario_id);
  const fecha = data.fecha ?? new Date();
  const metodo = data.metodo ?? 'Transferencia';

  await prisma.$executeRaw`
    SELECT sp_registrar_pago_deuda(
      ${usuario_id}::integer,
      ${deuda_id}::integer,
      ${data.cuota_id ?? null}::integer,
      ${data.cuenta_id}::integer,
      ${data.monto}::numeric,
      ${fecha}::date,
      ${metodo}::metodo_pago,
      ${data.url_comprobante ?? null}::text,
      ${data.notas ?? null}::text
    )
  `;

  return getDeudaById(deuda_id, usuario_id);
}
