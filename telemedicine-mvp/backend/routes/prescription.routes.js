const express = require('express');
const router = express.Router();
const { ensureAuthenticated, ensureDoctor } = require('../middlewares/auth.middleware');
const prescriptionController = require('../controllers/prescription.controller');

router.get('/', ensureAuthenticated, prescriptionController.getMyPrescriptions);
router.post('/create', ensureAuthenticated, ensureDoctor, prescriptionController.createPrescription);

module.exports = router;
