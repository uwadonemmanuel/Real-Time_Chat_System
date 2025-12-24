const express = require('express');
const messageController = require('../controllers/messageController');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth); // All routes require authentication

router.get('/:conversationId', messageController.getMessages);
router.post('/', messageController.sendMessage);
router.put('/:id/read', messageController.markAsRead);

module.exports = router;

