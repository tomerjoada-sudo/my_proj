const Post = require('../models/Post');

exports.createPost = async (req, res) => {
  try {
    const { content, image } = req.body;
    if (!content) return res.status(400).json({ message: 'content is required' });

    const post = await Post.create({
      authorId: req.userId,
      content,
      image: image || ''
    });

    return res.status(201).json(post);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

exports.getFeed = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('authorId', 'name avatar')
      .sort({ createdAt: -1 });

    return res.json(posts);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ✅ Toggle like/unlike
exports.likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const uid = req.userId;
    const index = post.likes.findIndex((id) => id.toString() === uid);

    // if already liked -> unlike
    if (index !== -1) {
      post.likes.splice(index, 1);
    } else {
      post.likes.push(uid);
    }

    await post.save();
    return res.json(post);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

exports.commentPost = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'text is required' });

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    post.comments.push({ userId: req.userId, text });
    await post.save();

    return res.json(post);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    if (post.authorId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    await post.deleteOne();
    return res.json({ message: 'Post deleted' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
