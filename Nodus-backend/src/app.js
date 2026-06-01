import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { authMiddleware } from './middlewares/auth.js';
import prisma from './config/db.js';

import authRoutes from './modules/auth/routes.js';
import usuariosRoutes from './modules/usuarios/routes.js';
import cuentasRoutes from './modules/cuentas/routes.js';
import categoriasRoutes from './modules/categorias/routes.js';
import transaccionesRoutes from './modules/transacciones/routes.js';
import deudasRoutes from './modules/deudas/routes.js';
import contactosRoutes from './modules/contactos/routes.js';
import aiRoutes from './modules/ai/routes.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(morgan('dev'));
app.use(express.json());

// Health check (público)
app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', timestamp: new Date(), db: 'connected' });
  } catch {
    res.status(503).json({ status: 'error', db: 'disconnected' });
  }
});

// Rutas públicas
app.use('/api/auth', authRoutes);

// Rutas protegidas
app.use('/api/usuarios', authMiddleware, usuariosRoutes);
app.use('/api/cuentas', authMiddleware, cuentasRoutes);
app.use('/api/categorias', authMiddleware, categoriasRoutes);
app.use('/api/transacciones', authMiddleware, transaccionesRoutes);
app.use('/api/deudas', authMiddleware, deudasRoutes);
app.use('/api/contactos', authMiddleware, contactosRoutes);
app.use('/api/ai', authMiddleware, aiRoutes);

// 404
app.use((_req, res) => {
  res.status(404).json({ error: { message: 'Ruta no encontrada' } });
});

app.use(errorHandler);

export default app;
