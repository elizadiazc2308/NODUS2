import * as usuariosService from './service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getMeController = asyncHandler(async (req, res) => {
  const user = await usuariosService.getMe(req.user.id);
  res.json({ data: user });
});

export const updateMeController = asyncHandler(async (req, res) => {
  const user = await usuariosService.updateMe(req.user.id, req.body);
  res.json({ data: user });
});
