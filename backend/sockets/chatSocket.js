const jwt = require('jsonwebtoken');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');

module.exports = (io) => {
  // ✅ Socket auth middleware (JWT)
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('No token'));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.userId;
      return next();
    } catch (err) {
      return next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    // console.log('Socket connected:', socket.id, 'user:', socket.userId);

    socket.on('joinRoom', async (roomId) => {
      try {
        if (!roomId) return;

        const convo = await Conversation.findById(roomId);
        if (!convo) return;

        const isMember = convo.participants.some((p) => p.toString() === socket.userId);
        if (!isMember) return;

        socket.join(roomId);
      } catch (e) {
        // ignore
      }
    });

    socket.on('sendMessage', async ({ roomId, content }) => {
      try {
        if (!roomId || !content) return;

        // ✅ verify conversation + membership
        const convo = await Conversation.findById(roomId);
        if (!convo) return;

        const isMember = convo.participants.some((p) => p.toString() === socket.userId);
        if (!isMember) return;

        const message = await Message.create({
          conversationId: roomId,
          senderId: socket.userId,
          content
        });

        io.to(roomId).emit('receiveMessage', message);
      } catch (e) {
        // ignore
      }
    });

    socket.on('disconnect', () => {
      // console.log('Socket disconnected:', socket.id);
    });
  });
};
