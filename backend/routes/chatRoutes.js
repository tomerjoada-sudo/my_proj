const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const {
  getConversations,
  createConversation,
  getMessages
} = require('../controllers/chatController');

router.get('/conversations', auth, getConversations);
router.post('/conversations', auth, createConversation);
router.get('/conversations/:id/messages', auth, getMessages);

module.exports = router;
