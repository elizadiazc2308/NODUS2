import { z } from 'zod';

export const chatSchema = z.object({
  mensaje: z.string().min(1).max(2000),
  conversacion_id: z.number().int().positive().optional(),
});
