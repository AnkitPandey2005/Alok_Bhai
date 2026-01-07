const Appointment = require('../models/Appointment.model');
const MedicalReport = require('../models/MedicalReport.model');
const User = require('../models/User.model');

module.exports = {
    getDashboard: async (req, res) => {
        try {
            // Fetch stats
            const totalPatients = await Appointment.distinct('patient').countDocuments();
            const appointmentsToday = await Appointment.countDocuments({
                doctor: req.user._id,
                date: {
                    $gte: new Date(new Date().setHours(0, 0, 0, 0)), // Start of today
                    $lt: new Date(new Date().setHours(23, 59, 59, 999)) // End of today
                }
            });
            const pendingRequests = await Appointment.countDocuments({ doctor: req.user._id, status: 'pending' });

            // Fetch recent appointments
            const recentAppointments = await Appointment.find({ doctor: req.user._id })
                .populate('patient', 'name email')
                .sort({ date: -1 })
                .limit(5);

            res.render('pages/doctor-dashboard', {
                layout: 'layouts/dashboard',
                user: req.user,
                stats: {
                    totalPatients,
                    appointmentsToday,
                    pendingRequests
                },
                appointments: recentAppointments
            });
        } catch (err) {
            console.error(err);
            res.redirect('/login');
        }
    },

    getAppointments: async (req, res) => {
        try {
            const appointments = await Appointment.find({ doctor: req.user._id })
                .populate('patient', 'name email')
                .sort({ date: 1 });

            res.render('pages/doctor-appointments', {
                layout: 'layouts/dashboard',
                user: req.user,
                appointments
            });
        } catch (err) {
            console.error(err);
            res.redirect('/doctor/dashboard');
        }
    },

    getPatients: async (req, res) => {
        try {
            // Find patients who have had appointments with this doctor
            const patients = await Appointment.find({ doctor: req.user._id })
                .distinct('patient')
                .populate('patient', 'name email image');

            // Note: distinct returns IDs, need to populate manually or use aggregation if distinct doesn't support populate directly in this version of mongoose. 
            // Better approach for MVP: Find appointments and extract unique patients

            const uniquePatientIds = await Appointment.find({ doctor: req.user._id }).distinct('patient');
            const patientList = await User.find({ _id: { $in: uniquePatientIds } });

            res.render('pages/doctor-patients', {
                layout: 'layouts/dashboard',
                user: req.user,
                patients: patientList
            });
        } catch (err) {
            console.error(err);
            res.redirect('/doctor/dashboard');
        }
    },

    getSettings: async (req, res) => {
        res.render('pages/doctor-settings', {
            layout: 'layouts/dashboard',
            user: req.user
        });
    },

    // For Patients to find doctors
    getAllDoctors: async (req, res) => {
        try {
            const doctors = await User.find({ role: 'doctor' }).select('name email role');
            // In a real app we would have a DoctorProfile model for specialty, rating etc.
            // For MVP we can mock specialty or add it to User model. 
            // Assuming User model holds basic info. 

            res.render('pages/doctors', {
                layout: 'layouts/dashboard',
                user: req.user,
                doctors: doctors.map(d => ({ ...d.toObject(), specialty: 'General', rating: 5.0 })) // Mock extra fields
            });
        } catch (err) {
            console.error(err);
            res.redirect('/patient/dashboard');
        }
    }
};
