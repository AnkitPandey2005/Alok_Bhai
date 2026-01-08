const express = require('express');
const router = express.Router();

const upload = require('../middlewares/upload.middleware');
const { ensureAuthenticated } = require('../middlewares/auth.middleware');
const userController = require('../controllers/user.controller');

router.get('/notifications', ensureAuthenticated, userController.getNotifications);
router.get('/profile', ensureAuthenticated, userController.getProfile);
router.post('/profile/update', ensureAuthenticated, upload.single('profileImage'), userController.updateProfile);

module.exports = router;
