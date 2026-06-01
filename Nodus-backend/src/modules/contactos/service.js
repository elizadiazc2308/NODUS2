import prisma from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';

export async function getContactos(usuario_id) {
  return prisma.contactos.findMany({
    where: { usuario_id, activo: true },
    orderBy: { nombre: 'asc' },
  });
}

export async function createContacto(usuario_id, data) {
  return prisma.contactos.create({ data: { ...data, usuario_id } });
}

export async function getContactoById(id, usuario_id) {
  const contacto = await prisma.contactos.findFirst({
    where: { id, usuario_id, activo: true },
  });
  if (!contacto) throw new AppError('Contacto no encontrado', 404);
  return contacto;
}

export async function updateContacto(id, usuario_id, data) {
  await getContactoById(id, usuario_id);
  return prisma.contactos.update({ where: { id }, data });
}

export async function deleteContacto(id, usuario_id) {
  await getContactoById(id, usuario_id);
  await prisma.contactos.update({ where: { id }, data: { activo: false } });
}
