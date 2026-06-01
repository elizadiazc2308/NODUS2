import { z } from 'zod';

export const createDeudaSchema = z.object({
  contacto_id: z.number().int().positive().optional(),
  rol: z.enum(['Acreedor', 'Deudor']),
  descripcion: z.string().max(200).optional(),
  monto_capital: z.number().positive(),
  tasa_interes: z.number().min(0).default(0),
  tipo_interes: z.enum(['Simple', 'Compuesto', 'SinInteres']).default('SinInteres'),
  monto_final_manual: z.number().positive().optional(),
  num_cuotas: z.number().int().min(0).optional(),
  frecuencia_pago: z.enum(['Diaria', 'Semanal', 'Quincenal', 'Mensual', 'Bimestral', 'Trimestral', 'Semestral', 'Anual', 'Unica', 'Personalizada']).optional(),
  cuenta_origen_id: z.number().int().positive().optional(),
  fecha_inicio: z.coerce.date().optional(),
  notas: z.string().max(500).optional(),
});

export const updateDeudaSchema = z.object({
  descripcion: z.string().max(200).optional(),
  notas: z.string().max(500).optional(),
  cuenta_origen_id: z.number().int().positive().optional(),
}).strict();

export const pagoDeudaSchema = z.object({
  cuota_id: z.number().int().positive().optional(),
  cuenta_id: z.number().int().positive(),
  monto: z.number().positive(),
  fecha: z.coerce.date().optional(),
  metodo: z.enum(['Efectivo', 'Transferencia', 'Consignacion', 'Tarjeta', 'Otro']).default('Transferencia'),
  url_comprobante: z.string().url().optional(),
  notas: z.string().max(255).optional(),
});
