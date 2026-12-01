const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('./models/User');
const { addUserMessage, addAssistantReply } = require('./services/chatService');
const { origins } = require('./config/cors');

module.exports = function initSocket(server) {
    const io = new Server(server, { cors: { origin: origins } });

  io.use(async (socket, next) => {
    try {
      const decoded = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (!user) return next(new Error('Unauthorized'));
      socket.userId = user._id.toString();
      next();
    } catch (err) {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    let sent = [];

    socket.on('chat:message', async ({ conversationId, content, category } = {}) => {
      try {
        // simple flood guard: max 20 messages per minute per connection
        const now = Date.now();
        sent = sent.filter((t) => now - t < 60000);
        if (sent.length >= 20) throw Object.assign(new Error('You are sending messages too quickly.'), { status: 429 });
        sent.push(now);

        const user = await User.findById(socket.userId);
        const convo = await addUserMessage({ user, conversationId, content, category });
        socket.emit('chat:started', { conversationId: convo._id.toString() });

        await addAssistantReply(convo, user);
        socket.emit('chat:response', { conversation: JSON.parse(JSON.stringify(convo)) });
      } catch (err) {
        socket.emit('chat:error', { conversationId, message: err.message || 'Something went wrong' });
      }
    });
  });

  return io;
};