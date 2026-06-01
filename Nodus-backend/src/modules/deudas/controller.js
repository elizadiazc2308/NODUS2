import * as deudasService from './service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getDeudasController = asyncHandler(async (req, res) => {
  const data = await deudasService.getDeudas(req.user.id, req.query);
  res.json({ data });
});

export const createDeudaController = asyncHandler(async (req, res) => {
  const data = await deudasService.createDeuda(req.user.id, req.body);
  res.status(201).json({ data });
});

export const getDeudaController = asyncHandler(async (req, res) => {
  const data = await deudasService.getDeudaById(req.params.id, req.user.id);
  res.json({ data });
});

export const updateDeudaController = asyncHandler(async (req, res) => {
  const data = await deudasService.updateDeuda(req.params.id, req.user.id, req.body);
  res.json({ data });
});

export const registrarPagoController = asyncHandler(async (req, res) => {
  const data = await deudasService.registrarPago(req.params.id, req.user.id, req.body);
  res.status(201).json({ data });
});
