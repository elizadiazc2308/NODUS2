import { env } from '../config/env.js';

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || 500;

  const body = {
    error: {
      message: err.message || 'Error interno del servidor',
      ...(err.details && { details: err.details }),
      ...(err.code && { code: err.code }),
    },
  };

  if (env.nodeEnv === 'development' && statusCode === 500) {
    body.error.stack = err.stack;
  }

  res.status(statusCode).json(body);
}
