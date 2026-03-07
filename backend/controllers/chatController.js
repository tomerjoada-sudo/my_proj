const Conversation = require('../models/Conversation');
const Message = require('../models/Message');

exports.getConversations = async (req, res) => {
  try {
    // conversations that include current user
    const conversations = await Conversation.find({
      participants: req.userId
    })
      .populate('participants', 'name email avatar')
      .sort({ updatedAt: -1 });

    return res.json(conversations);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

exports.createConversation = async (req, res) => {
  try {
    const { participantIds } = req.body; // array of userIds (excluding self allowed)
    if (!Array.isArray(participantIds) || participantIds.length === 0) {
      return res.status(400).json({ message: 'participantIds must be a non-empty array' });
    }

    // Ensure current user is included
    const participantsSet = new Set([req.userId, ...participantIds.map(String)]);
    const participants = Array.from(participantsSet);

    // If it's a 1:1 chat, reuse existing conversation if exists
    if (participants.length === 2) {
      const existing = await Conversation.findOne({
        participants: { $all: participants },
        $expr: { $eq: [{ $size: '$participants' }, 2] }
      });

      if (existing) return res.json(existing);
    }

    const conversation = await Conversation.create({ participants });
    const populated = await Conversation.findById(conversation._id).populate(
      'participants',
      'name email avatar'
    );

    return res.status(201).json(populated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const { id } = req.params; // conversationId

    // Verify user is participant
    const convo = await Conversation.findById(id);
    if (!convo) return res.status(404).json({ message: 'Conversation not found' });

    const isMember = convo.participants.some((p) => p.toString() === req.userId);
    if (!isMember) return res.status(403).json({ message: 'Unauthorized' });

    const messages = await Message.find({ conversationId: id })
      .populate('senderId', 'name email avatar')
      .sort({ createdAt: 1 });

    return res.json(messages);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
