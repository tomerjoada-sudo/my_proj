const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { getUserById, updateUser, searchUsers } = require('../controllers/userController');

router.get('/:id', auth, getUserById);
router.put('/:id', auth, updateUser);
router.get('/', auth, searchUsers); // /users?search=

module.exports = router;
