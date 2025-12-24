const express = require('express');
const chatController = require('../controllers/chatController');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth); // All routes require authentication

router.get('/', chatController.getConversations);
router.get('/:id', chatController.getConversation);
router.post('/', chatController.createConversation);
router.post('/group', chatController.createGroupChat);
router.delete('/:id', chatController.deleteConversation);

module.exports = router;

