const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middlewares/auth.middleware');

const patientController = require('../controllers/patient.controller');

router.get('/dashboard', ensureAuthenticated, patientController.getDashboard);
router.get('/emergency', ensureAuthenticated, patientController.getEmergencyPage);

const doctorController = require('../controllers/doctor.controller');
// View All Doctors
router.get('/doctors', ensureAuthenticated, doctorController.getAllDoctors);

const appointmentController = require('../controllers/appointment.controller');

router.get('/appointments', ensureAuthenticated, appointmentController.getAppointments);

const reportController = require('../controllers/report.controller');

router.get('/reports', ensureAuthenticated, reportController.getReports);

const messageController = require('../controllers/message.controller');

router.get('/messages', ensureAuthenticated, messageController.getMessagesPage);

// Health and Prescriptions routed via app.js to their specific files
module.exports = router;
