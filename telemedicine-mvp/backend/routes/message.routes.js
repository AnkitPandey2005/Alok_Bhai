const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middlewares/auth.middleware');
const messageController = require('../controllers/message.controller');

// API Routes
router.get('/:contactId', ensureAuthenticated, messageController.getMessagesApi);
router.post('/send', ensureAuthenticated, messageController.sendMessageApi);

module.exports = router;
