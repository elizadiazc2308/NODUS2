import * as authService from './service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const registerController = asyncHandler(async (req, res) => {
  const tokens = await authService.register(req.body);
  res.status(201).json({ data: tokens });
});

export const loginController = asyncHandler(async (req, res) => {
  const tokens = await authService.login(req.body);
  res.json({ data: tokens });
});

export const refreshController = asyncHandler(async (req, res) => {
  const result = await authService.refresh(req.body);
  res.json({ data: result });
});

export const logoutController = asyncHandler(async (req, res) => {
  await authService.logout(req.body);
  res.status(200).json({ data: { message: 'Sesión cerrada' } });
});
