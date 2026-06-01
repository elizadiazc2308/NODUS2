import { Server } from 'socket.io';
import { env } from './env.js';

let io;

export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: env.clientUrl,
      methods: ['GET', 'POST'],
    },
  });
  return io;
}

export function getIo() {
  return io;
}
