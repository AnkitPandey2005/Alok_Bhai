const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middlewares/auth.middleware');
const upload = require('../middlewares/upload.middleware');
const reportController = require('../controllers/report.controller');

// GET /patient/reports -> now handled by controller, but we need to update patient.routes.js to use this or move it here.
// Actually, in patient.routes.js we had a simple render. We should probably refactor to use this controller.
// For now, let's make this the API/Action route file if we were doing strict REST, 
// BUT the prompt implies a Monolithic MVC. 
// Let's use this file for specific report actions and map it in app.js

router.post('/upload', ensureAuthenticated, upload.single('reportFile'), reportController.uploadReport);

module.exports = router;
