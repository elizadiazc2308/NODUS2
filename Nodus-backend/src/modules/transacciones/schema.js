import { z } from 'zod';

export const createTransaccionSchema = z
  .object({
    tipo: z.enum(['Ingreso', 'Gasto', 'Transferencia']),
    monto: z.number().positive(),
    cuenta_origen_id: z.number().int().positive().optional(),
    cuenta_destino_id: z.number().int().positive().optional(),
    categoria_id: z.number().int().positive().optional(),
    contacto_id: z.number().int().positive().optional(),
    descripcion: z.string().max(500).optional(),
    fecha: z.coerce.date().optional(),
    notas: z.string().max(1000).optional(),
    metodo: z.enum(['Efectivo', 'Transferencia', 'Consignacion', 'Tarjeta', 'Otro']).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.tipo === 'Ingreso' && !data.cuenta_destino_id) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'cuenta_destino_id es requerido para ingresos', path: ['cuenta_destino_id'] });
    }
    if (data.tipo === 'Gasto' && !data.cuenta_origen_id) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'cuenta_origen_id es requerido para gastos', path: ['cuenta_origen_id'] });
    }
    if (data.tipo === 'Transferencia' && (!data.cuenta_origen_id || !data.cuenta_destino_id)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'cuenta_origen_id y cuenta_destino_id son requeridos para transferencias', path: ['cuenta_origen_id'] });
    }
  });

export const updateTransaccionSchema = z.object({
  descripcion: z.string().max(500).optional(),
  notas: z.string().max(1000).optional(),
  categoria_id: z.number().int().positive().optional(),
  fecha: z.coerce.date().optional(),
}).strict();
