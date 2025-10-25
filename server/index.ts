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
  console.log(`✅ User connected [${socket.id}]. Total users: ${connectedUsers}`);

  // Broadcast user count to all clients
  io.emit('userCount', connectedUsers);

  // Handle drawing events
  socket.on('draw', (event) => {
    console.log(`📨 Received draw event from [${socket.id}]:`, event.type);
    // Broadcast to all other clients
    socket.broadcast.emit('draw', event);
    console.log(`📤 Broadcasted to ${connectedUsers - 1} other users`);
  });

  // Handle clear canvas events
  socket.on('clear', () => {
    console.log(`🗑️ Clear canvas from [${socket.id}]`);
    // Broadcast to all other clients
    socket.broadcast.emit('clear');
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    connectedUsers--;
    console.log(`❌ User disconnected [${socket.id}]. Total users: ${connectedUsers}`);
    io.emit('userCount', connectedUsers);
  });
});

const PORT = 3001;
httpServer.listen(PORT, () => {
  console.log(`🚀 WebSocket server running on http://localhost:${PORT}`);
});
