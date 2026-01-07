const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middlewares/auth.middleware');
const consultationController = require('../controllers/consultation.controller');

router.get('/join/:appointmentId', ensureAuthenticated, consultationController.startConsultation);

module.exports = router;
