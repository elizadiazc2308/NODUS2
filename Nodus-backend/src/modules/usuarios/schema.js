import { z } from 'zod';

export const updateUsuarioSchema = z.object({
  nombre: z.string().min(2).max(120).optional(),
  telefono: z.string().max(20).optional(),
  avatar_url: z.string().url().optional(),
  moneda_default: z.string().length(3).optional(),
  zona_horaria: z.string().max(50).optional(),
  tema_preferido: z.enum(['Light', 'Dark', 'System']).optional(),
  idioma: z.string().max(5).optional(),
}).strict();
