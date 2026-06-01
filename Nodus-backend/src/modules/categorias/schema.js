import { z } from 'zod';

export const createCategoriaSchema = z.object({
  nombre: z.string().min(1).max(100),
  tipo: z.enum(['Ingreso', 'Gasto']),
  color: z.string().max(7).optional(),
  icono: z.string().max(50).optional(),
});

export const updateCategoriaSchema = createCategoriaSchema.partial().strict();
