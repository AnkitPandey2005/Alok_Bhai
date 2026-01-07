const Appointment = require('../models/Appointment.model');
const HealthRecord = require('../models/HealthRecord.model');
const MedicalReport = require('../models/MedicalReport.model'); // Need to ensure this exists or create it
// const Message = require('../models/Message.model'); // If message logic exists

module.exports = {
    getDashboard: async (req, res) => {
        try {
            // 1. Next Appointment (Single closest confirmed appointment)
            const nextAppointment = await Appointment.findOne({
                patient: req.user._id,
                status: 'verified',
                date: { $gte: new Date() }
            })
                .populate('doctor', 'name specialty')
                .sort({ date: 1 });

            // 2. Upcoming Appointments List (For the table)
            const upcomingAppointments = await Appointment.find({
                patient: req.user._id,
                status: { $in: ['pending', 'verified'] },
                date: { $gte: new Date() }
            })
                .populate('doctor', 'name specialty')
                .sort({ date: 1 })
                .limit(5);

            // 3. Pending Reports (Mock logic if Report model not fully linked, otherwise count)
            // Assuming MedicalReport model has 'patient' and 'status' fields
            // If MedicalReport doesn't exist yet, we'll return 0 to avoid crash
            let pendingReportsCount = 0;
            try {
                pendingReportsCount = await MedicalReport.countDocuments({
                    patient: req.user._id,
                    status: 'pending'
                });
            } catch (e) {
                // Ignore if model missing
            }

            // 4. Unread Messages (Mock or real)
            const unreadMessagesCount = 0; // consistent with current partial implementation

            // 5. Health Data for Vitals & Chart
            const healthRecords = await HealthRecord.find({ patient: req.user._id })
                .sort({ date: 1 })
                .limit(7);

            // Calculate Vitals Avg (BP)
            let bpAvg = "Not logged";
            if (healthRecords.length > 0) {
                const lastRecord = healthRecords[healthRecords.length - 1]; // Most recent
                bpAvg = `${lastRecord.bloodPressureSys}/${lastRecord.bloodPressureDia}`;
            }

            const healthData = {
                labels: healthRecords.map(r => new Date(r.date).toLocaleDateString('en-US', { weekday: 'short' })),
                heartRate: healthRecords.map(r => r.heartRate)
            };

            res.render('pages/patient-dashboard', {
                layout: 'layouts/dashboard',
                user: req.user,
                nextAppointment,
                upcomingAppointments,
                pendingReportsCount,
                unreadMessagesCount,
                bpAvg,
                healthData
            });
        } catch (err) {
            console.error(err);
            res.render('pages/patient-dashboard', {
                layout: 'layouts/dashboard',
                user: req.user,
                nextAppointment: null,
                upcomingAppointments: [],
                pendingReportsCount: 0,
                unreadMessagesCount: 0,
                bpAvg: "--/--",
                healthData: { labels: [], heartRate: [] }
            });
        }
    },

    getEmergencyPage: (req, res) => {
        res.render('pages/emergency', {
            layout: 'layouts/dashboard',
            user: req.user
        });
    }
};
