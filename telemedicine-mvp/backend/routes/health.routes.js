const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middlewares/auth.middleware');
const healthController = require('../controllers/health.controller');

router.get('/', ensureAuthenticated, healthController.getHealthPage);
router.post('/save', ensureAuthenticated, healthController.saveHealthData);

module.exports = router;
