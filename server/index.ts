import { Server } from 'socket.io';
import { createServer } from 'http';

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: {
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

let connectedUsers = 0;

io.on('connection', (socket) => {
  connectedUsers++;
  console.log(`User connected. Total users: ${connectedUsers}`);

  // Broadcast user count to all clients
  io.emit('userCount', connectedUsers);

  // Handle drawing events
  socket.on('draw', (event) => {
    // Broadcast to all other clients
    socket.broadcast.emit('draw', event);
  });

  // Handle clear canvas events
  socket.on('clear', () => {
    // Broadcast to all other clients
    socket.broadcast.emit('clear');
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    connectedUsers--;
    console.log(`User disconnected. Total users: ${connectedUsers}`);
    io.emit('userCount', connectedUsers);
  });
});

const PORT = 3001;
httpServer.listen(PORT, () => {
  console.log(`WebSocket server running on http://localhost:${PORT}`);
});
