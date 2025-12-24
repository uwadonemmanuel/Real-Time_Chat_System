const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const User = require('../models/User');

exports.getConversations = async (req, res) => {
  try {
    const userId = req.user._id;

    const conversations = await Conversation.find({
      participants: userId,
    })
      .populate('participants', 'username avatar status')
      .populate('lastMessage')
      .populate('groupAdmin', 'username')
      .sort({ lastMessageAt: -1 });

    res.json({ conversations });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getConversation = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const conversation = await Conversation.findOne({
      _id: id,
      participants: userId,
    })
      .populate('participants', 'username avatar status')
      .populate('lastMessage')
      .populate('groupAdmin', 'username');

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    res.json({ conversation });
  } catch (error) {
    console.error('Get conversation error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.createConversation = async (req, res) => {
  try {
    const { participantIds } = req.body;
    const userId = req.user._id;

    if (!participantIds || !Array.isArray(participantIds) || participantIds.length === 0) {
      return res.status(400).json({ error: 'Participant IDs required' });
    }

    // Check if conversation already exists (for 1-on-1)
    if (participantIds.length === 1) {
      const existing = await Conversation.findOne({
        isGroup: false,
        participants: { $all: [userId, ...participantIds] },
      })
        .populate('participants', 'username avatar status');

      if (existing) {
        return res.json({ conversation: existing });
      }
    }

    const conversation = await Conversation.create({
      participants: [userId, ...participantIds],
      isGroup: participantIds.length > 1,
    });

    await conversation.populate('participants', 'username avatar status');

    res.status(201).json({ conversation });
  } catch (error) {
    console.error('Create conversation error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.createGroupChat = async (req, res) => {
  try {
    const { groupName, participantIds } = req.body;
    const userId = req.user._id;

    if (!groupName || !participantIds || !Array.isArray(participantIds) || participantIds.length < 2) {
      return res.status(400).json({
        error: 'Group name and at least 2 participants required',
      });
    }

    const conversation = await Conversation.create({
      participants: [userId, ...participantIds],
      isGroup: true,
      groupName,
      groupAdmin: userId,
    });

    await conversation.populate('participants', 'username avatar status');
    await conversation.populate('groupAdmin', 'username');

    res.status(201).json({ conversation });
  } catch (error) {
    console.error('Create group chat error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.deleteConversation = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const conversation = await Conversation.findOne({
      _id: id,
      participants: userId,
    });

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    // Only group admin can delete group chats
    if (conversation.isGroup && conversation.groupAdmin.toString() !== userId.toString()) {
      return res.status(403).json({ error: 'Only group admin can delete group chat' });
    }

    // Delete all messages
    await Message.deleteMany({ conversation: id });

    // Delete conversation
    await Conversation.findByIdAndDelete(id);

    res.json({ message: 'Conversation deleted successfully' });
  } catch (error) {
    console.error('Delete conversation error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

