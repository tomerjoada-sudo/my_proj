const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const {
  sendRequest,
  acceptRequest,
  rejectRequest,
  listFriends,
  incomingRequests
} = require('../controllers/friendController');

router.post('/request', auth, sendRequest);
router.post('/accept', auth, acceptRequest);
router.post('/reject', auth, rejectRequest);
router.get('/list', auth, listFriends);
router.get('/incoming', auth, incomingRequests);

module.exports = router;
