const FriendRequest = require('../models/FriendRequest');
const User = require('../models/User');

exports.sendRequest = async (req, res) => {
  try {
    const { toUserId } = req.body;
    if (!toUserId) return res.status(400).json({ message: 'toUserId is required' });

    if (toUserId === req.userId) {
      return res.status(400).json({ message: 'Cannot friend yourself' });
    }

    const exists = await FriendRequest.findOne({
      fromUserId: req.userId,
      toUserId,
      status: 'pending'
    });

    if (exists) return res.status(400).json({ message: 'Request already sent' });

    const request = await FriendRequest.create({
      fromUserId: req.userId,
      toUserId,
      status: 'pending'
    });

    return res.status(201).json(request);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

exports.acceptRequest = async (req, res) => {
  try {
    const { requestId } = req.body;
    if (!requestId) return res.status(400).json({ message: 'requestId is required' });

    const request = await FriendRequest.findById(requestId);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    if (request.toUserId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    request.status = 'accepted';
    await request.save();

    await User.findByIdAndUpdate(request.fromUserId, { $addToSet: { friends: request.toUserId } });
    await User.findByIdAndUpdate(request.toUserId, { $addToSet: { friends: request.fromUserId } });

    return res.json({ message: 'Friend request accepted' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

exports.rejectRequest = async (req, res) => {
  try {
    const { requestId } = req.body;
    if (!requestId) return res.status(400).json({ message: 'requestId is required' });

    const request = await FriendRequest.findById(requestId);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    if (request.toUserId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    request.status = 'rejected';
    await request.save();

    return res.json({ message: 'Friend request rejected' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

exports.listFriends = async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate('friends', 'name email avatar bio');
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json(user.friends || []);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

exports.incomingRequests = async (req, res) => {
  try {
    const requests = await FriendRequest.find({ toUserId: req.userId, status: 'pending' })
      .populate('fromUserId', 'name email avatar');
    return res.json(requests);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
