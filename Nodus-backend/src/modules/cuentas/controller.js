import * as cuentasService from './service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getCuentasController = asyncHandler(async (req, res) => {
  const data = await cuentasService.getCuentas(req.user.id);
  res.json({ data });
});

export const createCuentaController = asyncHandler(async (req, res) => {
  const data = await cuentasService.createCuenta(req.user.id, req.body);
  res.status(201).json({ data });
});

export const getCuentaController = asyncHandler(async (req, res) => {
  const data = await cuentasService.getCuentaById(req.params.id, req.user.id);
  res.json({ data });
});

export const updateCuentaController = asyncHandler(async (req, res) => {
  const data = await cuentasService.updateCuenta(req.params.id, req.user.id, req.body);
  res.json({ data });
});

export const deleteCuentaController = asyncHandler(async (req, res) => {
  await cuentasService.deleteCuenta(req.params.id, req.user.id);
  res.status(200).json({ data: { message: 'Cuenta archivada' } });
});
