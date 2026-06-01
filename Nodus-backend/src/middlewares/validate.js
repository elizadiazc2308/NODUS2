import { ZodError } from 'zod';

export function validate(schema) {
  return (req, _res, next) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const details = err.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }));
        return next({ statusCode: 400, message: 'Datos inválidos', details, isOperational: true });
      }
      next(err);
    }
  };
}
