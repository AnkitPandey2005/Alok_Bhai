const express = require('express');
const router = express.Router();

const { ensureAuthenticated } = require('../middlewares/auth.middleware');
const userController = require('../controllers/user.controller');

router.get('/notifications', ensureAuthenticated, userController.getNotifications);

module.exports = router;
