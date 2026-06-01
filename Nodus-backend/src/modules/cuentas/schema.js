import { z } from 'zod';

export const createCuentaSchema = z.object({
  nombre: z.string().min(1).max(60),
  tipo: z.enum(['Efectivo', 'Debito', 'Credito', 'Ahorro', 'Inversion', 'Otro']).default('Debito'),
  saldo_inicial: z.number().default(0),
  moneda: z.string().length(3).default('COP'),
  color: z.string().max(20).optional(),
  icono: z.string().max(40).optional(),
  cupo_total: z.number().positive().optional(),
});

export const updateCuentaSchema = createCuentaSchema.partial().strict();
