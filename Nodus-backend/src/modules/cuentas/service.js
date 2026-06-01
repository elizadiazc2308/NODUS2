import prisma from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';

export async function getCuentas(usuario_id) {
  return prisma.cuentas.findMany({
    where: { usuario_id, archivada: false },
    orderBy: { created_at: 'asc' },
  });
}

export async function createCuenta(usuario_id, data) {
  const { saldo_inicial = 0, ...rest } = data;
  return prisma.cuentas.create({
    data: { ...rest, usuario_id, saldo_inicial, saldo_actual: saldo_inicial },
  });
}

export async function getCuentaById(id, usuario_id) {
  const cuenta = await prisma.cuentas.findFirst({
    where: { id, usuario_id, archivada: false },
  });
  if (!cuenta) throw new AppError('Cuenta no encontrada', 404);
  return cuenta;
}

export async function updateCuenta(id, usuario_id, data) {
  await getCuentaById(id, usuario_id);
  return prisma.cuentas.update({ where: { id }, data });
}

export async function deleteCuenta(id, usuario_id) {
  await getCuentaById(id, usuario_id);
  await prisma.cuentas.update({ where: { id }, data: { archivada: true } });
}
