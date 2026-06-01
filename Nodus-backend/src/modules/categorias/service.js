import prisma from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';

export async function getCategorias(usuario_id, tipo) {
  const where = { usuario_id, archivada: false };
  if (tipo && tipo !== 'all') where.tipo = tipo;
  return prisma.categorias.findMany({ where, orderBy: { nombre: 'asc' } });
}

export async function createCategoria(usuario_id, data) {
  return prisma.categorias.create({ data: { ...data, usuario_id } });
}

export async function getCategoriaById(id, usuario_id) {
  const cat = await prisma.categorias.findFirst({
    where: { id, usuario_id, archivada: false },
  });
  if (!cat) throw new AppError('Categoría no encontrada', 404);
  return cat;
}

export async function updateCategoria(id, usuario_id, data) {
  await getCategoriaById(id, usuario_id);
  return prisma.categorias.update({ where: { id }, data });
}

export async function deleteCategoria(id, usuario_id) {
  await getCategoriaById(id, usuario_id);
  await prisma.categorias.update({ where: { id }, data: { archivada: true } });
}
