import prisma from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';

export async function getMe(id) {
  const user = await prisma.usuarios.findUnique({
    where: { id },
    select: {
      id: true,
      nombre: true,
      email: true,
      telefono: true,
      avatar_url: true,
      moneda_default: true,
      zona_horaria: true,
      tema_preferido: true,
      created_at: true,
    },
  });
  if (!user) throw new AppError('Usuario no encontrado', 404);
  return user;
}

export async function updateMe(id, data) {
  const user = await prisma.usuarios.update({
    where: { id },
    data,
    select: {
      id: true,
      nombre: true,
      email: true,
      telefono: true,
      avatar_url: true,
      moneda_default: true,
      zona_horaria: true,
      tema_preferido: true,
      updated_at: true,
    },
  });
  return user;
}
