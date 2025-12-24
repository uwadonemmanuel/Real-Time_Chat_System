const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const User = require('../models/User');
const { redis } = require('../config/redis');

// Store user socket mapping
const userSockets = new Map();

const handleConnection = async (socket) => {
  console.log(`✅ User connected: ${socket.id}`);
  
  const userId = socket.user.id;
  userSockets.set(userId, socket.id);

  // Update user status
  await User.findByIdAndUpdate(userId, {
    status: 'online',
    socketId: socket.id,
  });

  // Store in Redis
  await redis.hset('online_users', userId, socket.id);

  // Broadcast online status
  socket.broadcast.emit('user:online', {
    userId,
    status: 'online',
  });

  // Send user's conversations
  const conversations = await Conversation.find({
    participants: userId,
  })
    .populate('participants', 'username avatar status')
    .populate('lastMessage')
    .sort({ lastMessageAt: -1 });

  socket.emit('conversations:list', conversations);
};

const handleDisconnect = async (socket) => {
  console.log(`❌ User disconnected: ${socket.id}`);
  
  const userId = socket.user.id;
  userSockets.delete(userId);

  // Update user status
  await User.findByIdAndUpdate(userId, {
    status: 'offline',
    lastSeen: new Date(),
    socketId: null,
  });

  // Remove from Redis
  await redis.hdel('online_users', userId);

  // Broadcast offline status
  socket.broadcast.emit('user:offline', {
    userId,
    status: 'offline',
    lastSeen: new Date(),
  });
};

const handleMessage = async (socket, data) => {
  try {
    const { conversationId, content, messageType = 'text', fileUrl, fileName } = data;
    const senderId = socket.user.id;

    // Verify conversation exists and user is participant
    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: senderId,
    });

    if (!conversation) {
      return socket.emit('error', { message: 'Conversation not found' });
    }

    // Create message
    const message = await Message.create({
      conversation: conversationId,
      sender: senderId,
      content,
      messageType,
      fileUrl,
      fileName,
      readBy: [{ user: senderId }],
    });

    await message.populate('sender', 'username avatar');

    // Update conversation
    await Conversation.findByIdAndUpdate(conversationId, {
      lastMessage: message._id,
      lastMessageAt: new Date(),
    });

    // Emit to conversation room (all participants in the room)
    socket.to(conversationId).emit('message:received', message);

    // Confirm to sender
    socket.emit('message:sent', message);

    // Cache recent messages
    const cacheKey = `messages:${conversationId}`;
    await redis.zadd(cacheKey, Date.now(), JSON.stringify(message));
    await redis.expire(cacheKey, 3600); // 1 hour

  } catch (error) {
    console.error('Error handling message:', error);
    socket.emit('error', { message: 'Failed to send message' });
  }
};

const handleTyping = (socket, data) => {
  const { conversationId, isTyping } = data;
  socket.to(conversationId).emit('user:typing', {
    userId: socket.user.id,
    conversationId,
    isTyping,
  });
};

const handleMessageRead = async (socket, data) => {
  try {
    const { messageId } = data;
    const userId = socket.user.id;

    const message = await Message.findByIdAndUpdate(
      messageId,
      {
        $addToSet: {
          readBy: { user: userId, readAt: new Date() },
        },
      },
      { new: true }
    ).populate('conversation');

    if (!message) {
      return socket.emit('error', { message: 'Message not found' });
    }

    // Verify user is participant
    const isParticipant = message.conversation.participants.some(
      (p) => p.toString() === userId
    );

    if (!isParticipant) {
      return socket.emit('error', { message: 'Not a participant' });
    }

    // Notify sender
    const senderId = message.sender.toString();
    const senderSocketId = userSockets.get(senderId);
    if (senderSocketId) {
      socket.to(senderSocketId).emit('message:read', {
        messageId,
        readBy: userId,
      });
    }
  } catch (error) {
    console.error('Error marking message as read:', error);
    socket.emit('error', { message: 'Failed to mark message as read' });
  }
};

const handleJoinConversation = async (socket, data) => {
  try {
    const { conversationId } = data;
    const userId = socket.user.id;

    // Verify user is participant
    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: userId,
    });

    if (!conversation) {
      return socket.emit('error', { message: 'Conversation not found' });
    }

    socket.join(conversationId);

    // Load recent messages from cache or DB
    const cacheKey = `messages:${conversationId}`;
    const cached = await redis.zrange(cacheKey, 0, 49);

    if (cached.length > 0) {
      const messages = cached.map(m => JSON.parse(m));
      socket.emit('messages:history', messages);
    } else {
      const messages = await Message.find({ conversation: conversationId })
        .populate('sender', 'username avatar')
        .sort({ createdAt: -1 })
        .limit(50);

      socket.emit('messages:history', messages.reverse());
    }
  } catch (error) {
    console.error('Error joining conversation:', error);
    socket.emit('error', { message: 'Failed to join conversation' });
  }
};

module.exports = {
  handleConnection,
  handleDisconnect,
  handleMessage,
  handleTyping,
  handleMessageRead,
  handleJoinConversation,
  userSockets,
};

