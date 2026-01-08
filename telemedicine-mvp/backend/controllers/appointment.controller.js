const Appointment = require('../models/Appointment.model');
const DoctorProfile = require('../models/DoctorProfile.model');

module.exports = {
    // Get all appointments for the logged-in patient
    getAppointments: async (req, res) => {
        try {
            const appointments = await Appointment.find({
                $or: [{ patient: req.user._id }, { doctor: req.user._id }]
            })
                .populate('doctor', 'name email')
                .populate('patient', 'name email')
                .sort({ date: 1 });

            res.render('pages/appointments', {
                layout: 'layouts/dashboard',
                user: req.user,
                appointments: appointments
            });
        } catch (err) {
            console.error(err);
            res.redirect('/patient/dashboard');
        }
    },

    // JSON API for Notifications
    getAppointmentsApi: async (req, res) => {
        try {
            // Find verified appointments for today
            const startOfDay = new Date();
            startOfDay.setHours(0, 0, 0, 0);

            const endOfDay = new Date();
            endOfDay.setHours(23, 59, 59, 999);

            const appointments = await Appointment.find({
                $or: [{ patient: req.user._id }, { doctor: req.user._id }],
                status: 'verified',
                date: { $gte: startOfDay, $lte: endOfDay }
            });

            res.json(appointments);
        } catch (err) {
            res.json([]);
        }
    },

    // Book a new appointment
    bookAppointment: async (req, res) => {
        try {
            const { doctorId, date, reason, type } = req.body;

            await Appointment.create({
                patient: req.user._id,
                doctor: doctorId,
                date: new Date(date),
                reason,
                type,
                status: 'pending'
            });

            res.redirect('/patient/appointments');
        } catch (err) {
            console.error(err);
            res.redirect('/patient/doctors?error=true');
        }
    },

    // Update appointment status (Doctor side)
    updateStatus: async (req, res) => {
        try {
            const { id } = req.params;
            const { status } = req.body;

            await Appointment.findByIdAndUpdate(id, { status });

            res.redirect('/doctor/appointments');
        } catch (err) {
            console.error(err);
            res.redirect('/doctor/dashboard?error=true');
        }
    },


    // Cancel Appointment (Delete)
    cancelAppointment: async (req, res) => {
        try {
            const { id } = req.params;
            await Appointment.findByIdAndDelete(id);
            res.redirect('/patient/appointments');
        } catch (err) {
            console.error(err);
            res.redirect('/patient/appointments?error=true');
        }
    }
};
