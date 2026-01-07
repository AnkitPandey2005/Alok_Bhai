const User = require('../models/User.model');
const Message = require('../models/Message.model');
const Appointment = require('../models/Appointment.model');

exports.getNotifications = async (req, res) => {
    try {
        const userId = req.user._id;
        const userRole = req.user.role;

        let notifications = [];

        // 1. Unread Messages
        const unreadMessages = await Message.find({ receiver: userId, read: false })
            .populate('sender', 'name profileImage')
            .sort({ createdAt: -1 });

        unreadMessages.forEach(msg => {
            notifications.push({
                type: 'message',
                text: `New message from ${msg.sender.name}`,
                time: msg.createdAt,
                link: '/patient/messages', // Default link, can be adjusted
                id: msg._id,
                senderImg: msg.sender.profileImage
            });
        });

        // 2. Pending Appointments
        if (userRole === 'doctor') {
            const pendingAppointments = await Appointment.find({ doctor: userId, status: 'pending' })
                .populate('patient', 'name profileImage');

            pendingAppointments.forEach(appt => {
                notifications.push({
                    type: 'appointment',
                    text: `New appointment request from ${appt.patient.name}`,
                    time: appt.createdAt,
                    link: '/doctor/appointments',
                    id: appt._id,
                    senderImg: appt.patient.profileImage
                });
            });
        } else if (userRole === 'patient') {
            // Pending appointments for patient (reminder)
            const pendingAppointments = await Appointment.find({ patient: userId, status: 'pending' })
                .populate('doctor', 'name profileImage');

            pendingAppointments.forEach(appt => {
                notifications.push({
                    type: 'appointment',
                    text: `Appointment pending with Dr. ${appt.doctor.name}`,
                    time: appt.createdAt,
                    link: '/patient/appointments',
                    id: appt._id,
                    senderImg: appt.doctor.profileImage
                });
            });
        }

        // Sort by time descending
        notifications.sort((a, b) => new Date(b.time) - new Date(a.time));

        res.status(200).json({
            success: true,
            count: notifications.length,
            notifications
        });

    } catch (error) {
        console.error('Notification Error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};
