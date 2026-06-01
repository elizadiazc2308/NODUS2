import * as transaccionesService from './service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getTransaccionesController = asyncHandler(async (req, res) => {
  const result = await transaccionesService.getTransacciones(req.user.id, req.query);
  res.json(result);
});

export const createTransaccionController = asyncHandler(async (req, res) => {
  const data = await transaccionesService.createTransaccion(req.user.id, req.body);
  res.status(201).json({ data });
});

export const getTransaccionController = asyncHandler(async (req, res) => {
  const data = await transaccionesService.getTransaccionById(req.params.id, req.user.id);
  res.json({ data });
});

export const updateTransaccionController = asyncHandler(async (req, res) => {
  const data = await transaccionesService.updateTransaccion(req.params.id, req.user.id, req.body);
  res.json({ data });
});

export const deleteTransaccionController = asyncHandler(async (req, res) => {
  await transaccionesService.deleteTransaccion(req.params.id, req.user.id);
  res.status(200).json({ data: { message: 'Transacción eliminada' } });
});
