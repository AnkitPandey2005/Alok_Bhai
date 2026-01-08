const User = require('../models/User.model');
const Message = require('../models/Message.model');
const Appointment = require('../models/Appointment.model');
const DoctorProfile = require('../models/DoctorProfile.model');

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

exports.getProfile = async (req, res) => {
    try {
        let doctorProfile = null;
        if (req.user.role === 'doctor') {
            doctorProfile = await DoctorProfile.findOne({ user: req.user._id });
        }

        res.render('pages/profile', {
            layout: 'layouts/dashboard',
            user: req.user,
            doctorProfile // Pass to view
        });
    } catch (error) {
        console.error(error);
        res.redirect('/patient/dashboard');
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const {
            phone, dateOfBirth, gender, bloodGroup, medicalConsent,
            // Doctor specific fields:
            specialty, qualification, registrationNumber, hospital, city, state, experience, availableTimeSlots
        } = req.body;

        const updates = {
            phone,
            dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
            gender,
            bloodGroup,
            medicalConsent: medicalConsent === 'on'
        };

        if (req.file) {
            updates.profileImage = req.file.path;
        }

        await User.findByIdAndUpdate(req.user._id, updates);

        // Update Doctor Profile if user is a doctor
        if (req.user.role === 'doctor') {
            const doctorUpdates = {
                specialty,
                qualification,
                registrationNumber,
                hospital,
                city,
                state,
                experience,
                availableTimeSlots: availableTimeSlots ? availableTimeSlots.split(',').map(s => s.trim()) : []
            };

            // Upsert doctor profile
            await DoctorProfile.findOneAndUpdate(
                { user: req.user._id },
                { $set: doctorUpdates },
                { new: true, upsert: true } // Create if not exists
            );
        }

        const redirectUrl = req.user.role === 'doctor' ? '/doctor/dashboard' : '/patient/dashboard';
        res.redirect('/api/users/profile');
    } catch (error) {
        console.error(error);
        res.redirect('/api/users/profile?error=true');
    }
};
