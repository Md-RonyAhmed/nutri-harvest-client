import { createServer } from 'node:http';
import next from 'next';
import { Server as SocketIOServer } from 'socket.io';

const dev = process.env.NODE_ENV !== 'production';
const hostname = process.env.HOSTNAME || '0.0.0.0';
const port = Number(process.env.PORT || 3000);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

await app.prepare();

const httpServer = createServer((req, res) => {
  handle(req, res);
});

const io = new SocketIOServer(httpServer, {
  path: '/socket.io',
  addTrailingSlash: false,
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

globalThis._nutriharvestIo = io;

io.on('connection', (socket) => {
  const role = socket.handshake.auth?.role;
  if (role === 'admin') {
    socket.join('admin');
  }
  const orderId = socket.handshake.auth?.orderId;
  if (typeof orderId === 'string' && orderId.trim()) {
    socket.join(`order:${orderId.trim()}`);
  }
});

httpServer.listen(port, hostname, () => {
  console.log(`> NutriHarvest + Socket.IO ready on http://${hostname}:${port}`);
});
