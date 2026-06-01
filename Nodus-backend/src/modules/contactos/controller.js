import * as contactosService from './service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getContactosController = asyncHandler(async (req, res) => {
  const data = await contactosService.getContactos(req.user.id);
  res.json({ data });
});

export const createContactoController = asyncHandler(async (req, res) => {
  const data = await contactosService.createContacto(req.user.id, req.body);
  res.status(201).json({ data });
});

export const getContactoController = asyncHandler(async (req, res) => {
  const data = await contactosService.getContactoById(req.params.id, req.user.id);
  res.json({ data });
});

export const updateContactoController = asyncHandler(async (req, res) => {
  const data = await contactosService.updateContacto(req.params.id, req.user.id, req.body);
  res.json({ data });
});

export const deleteContactoController = asyncHandler(async (req, res) => {
  await contactosService.deleteContacto(req.params.id, req.user.id);
  res.status(200).json({ data: { message: 'Contacto desactivado' } });
});
