import { z } from 'zod';

export const registerSchema = z.object({
  nombre: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(6).max(128),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const refreshSchema = z
  .object({
    refreshToken: z.string().min(1).optional(),
    refresh_token: z.string().min(1).optional(),
  })
  .refine((data) => data.refreshToken || data.refresh_token, {
    message: 'refreshToken o refresh_token requerido',
    path: ['refreshToken'],
  });

export const logoutSchema = z
  .object({
    refreshToken: z.string().min(1).optional(),
    refresh_token: z.string().min(1).optional(),
  })
  .refine((data) => data.refreshToken || data.refresh_token, {
    message: 'refreshToken o refresh_token requerido',
    path: ['refreshToken'],
  });
