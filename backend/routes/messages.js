const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { sendMessage, getConversations, getMessages, getUnreadCount } = require('../controllers/messageController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.post(
  '/',
  protect,
  [
    body('receiverId').notEmpty().withMessage('Receiver ID is required'),
    body('content').trim().notEmpty().withMessage('Message content is required'),
  ],
  validate,
  sendMessage
);

router.get('/conversations', protect, getConversations);
router.get('/unread', protect, getUnreadCount);
router.get('/:userId', protect, getMessages);

module.exports = router;
