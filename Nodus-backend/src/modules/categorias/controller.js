import * as categoriasService from './service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getCategoriasController = asyncHandler(async (req, res) => {
  const data = await categoriasService.getCategorias(req.user.id, req.query.tipo);
  res.json({ data });
});

export const createCategoriaController = asyncHandler(async (req, res) => {
  const data = await categoriasService.createCategoria(req.user.id, req.body);
  res.status(201).json({ data });
});

export const updateCategoriaController = asyncHandler(async (req, res) => {
  const data = await categoriasService.updateCategoria(req.params.id, req.user.id, req.body);
  res.json({ data });
});

export const deleteCategoriaController = asyncHandler(async (req, res) => {
  await categoriasService.deleteCategoria(req.params.id, req.user.id);
  res.status(200).json({ data: { message: 'Categoría archivada' } });
});
