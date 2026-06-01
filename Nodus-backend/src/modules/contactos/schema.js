import { z } from 'zod';

export const createContactoSchema = z.object({
  nombre: z.string().min(1).max(120),
  alias: z.string().max(60).optional(),
  telefono: z.string().max(20).optional(),
  email: z.string().email().optional().or(z.literal('')),
  documento: z.string().max(30).optional(),
  notas: z.string().optional(),
  calificacion: z.enum(['Bueno', 'Normal', 'Riesgo']).default('Normal'),
});

export const updateContactoSchema = createContactoSchema.partial().strict();
