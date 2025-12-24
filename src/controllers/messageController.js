const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const { redis } = require('../config/redis');

exports.getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const userId = req.user._id;

    // Verify user is participant
    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: userId,
    });

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    const skip = (page - 1) * limit;

    const messages = await Message.find({ conversation: conversationId })
      .populate('sender', 'username avatar')
      .populate('readBy.user', 'username')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    res.json({
      messages: messages.reverse(),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: await Message.countDocuments({ conversation: conversationId }),
      },
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const { conversationId, content, messageType = 'text', fileUrl, fileName } = req.body;
    const userId = req.user._id;

    // Verify user is participant
    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: userId,
    });

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    // Create message
    const message = await Message.create({
      conversation: conversationId,
      sender: userId,
      content,
      messageType,
      fileUrl,
      fileName,
      readBy: [{ user: userId }],
    });

    await message.populate('sender', 'username avatar');

    // Update conversation
    await Conversation.findByIdAndUpdate(conversationId, {
      lastMessage: message._id,
      lastMessageAt: new Date(),
    });

    // Emit via Socket.io if available (using conversation room)
    const io = req.app.get('io');
    if (io) {
      io.to(conversationId.toString()).emit('message:received', message);
    }

    // Cache recent messages
    const cacheKey = `messages:${conversationId}`;
    await redis.zadd(cacheKey, Date.now(), JSON.stringify(message));
    await redis.expire(cacheKey, 3600); // 1 hour

    res.status(201).json({ message });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const message = await Message.findById(id).populate('conversation');

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    // Verify user is participant
    const isParticipant = message.conversation.participants.some(
      (p) => p.toString() === userId.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({ error: 'Not a participant in this conversation' });
    }

    // Check if already read
    const alreadyRead = message.readBy.some(
      (r) => r.user.toString() === userId.toString()
    );

    if (!alreadyRead) {
      message.readBy.push({ user: userId, readAt: new Date() });
      await message.save();

      // Emit read receipt via Socket.io
      const io = req.app.get('io');
      if (io) {
        io.to(message.sender.toString()).emit('message:read', {
          messageId: id,
          readBy: userId,
        });
      }
    }

    res.json({ message });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

