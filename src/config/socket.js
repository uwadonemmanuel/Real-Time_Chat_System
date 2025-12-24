const socketio = require('socket.io');
const socketAuth = require('../middleware/socketAuth');
const {
  handleConnection,
  handleDisconnect,
  handleMessage,
  handleTyping,
  handleMessageRead,
  handleJoinConversation,
} = require('../socket/handlers');

const initializeSocket = (server) => {
  const io = socketio(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
    },
  });

  // Authentication middleware
  io.use(socketAuth);

  io.on('connection', (socket) => {
    handleConnection(socket);

    socket.on('message:send', (data) => handleMessage(socket, data));
    socket.on('typing', (data) => handleTyping(socket, data));
    socket.on('message:read', (data) => handleMessageRead(socket, data));
    socket.on('conversation:join', (data) => handleJoinConversation(socket, data));
    socket.on('disconnect', () => handleDisconnect(socket));
  });

  return io;
};

module.exports = initializeSocket;

