import './config/env.js';
import http from 'http';
import app from './app.js';
import { initSocket } from './config/socket.js';
import { env } from './config/env.js';
import prisma from './config/db.js';

const server = http.createServer(app);
initSocket(server);

async function start() {
  try {
    await prisma.$connect();
    server.listen(env.port, () => {
      console.log(`Servidor Nodus corriendo en http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('Error al iniciar el servidor:', err);
    process.exit(1);
  }
}

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  server.close(() => process.exit(0));
});

start();
