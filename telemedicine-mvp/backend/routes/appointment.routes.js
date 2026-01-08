const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middlewares/auth.middleware');
const appointmentController = require('../controllers/appointment.controller');

// Routes
router.get('/', ensureAuthenticated, appointmentController.getAppointments);
router.get('/list', ensureAuthenticated, appointmentController.getAppointmentsApi); // New JSON endpoint
router.post('/book', ensureAuthenticated, appointmentController.bookAppointment);
router.post('/:id/status', ensureAuthenticated, appointmentController.updateStatus);
router.post('/cancel/:id', ensureAuthenticated, appointmentController.cancelAppointment);

module.exports = router;
