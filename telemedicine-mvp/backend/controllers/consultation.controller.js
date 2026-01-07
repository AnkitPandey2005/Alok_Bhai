const Consultation = require('../models/Consultation.model');
const { v4: uuidv4 } = require('uuid');

module.exports = {
    // Start or join a consultation
    startConsultation: async (req, res) => {
        const appointmentId = req.params.appointmentId;
        // In a real app, check if appointment exists and if it's time

        const roomName = `mediconnect-${uuidv4()}`;

        res.render('pages/consultation', {
            layout: 'layouts/dashboard',
            user: req.user,
            roomName: roomName,
            appointmentId: appointmentId
        });
    }
};
