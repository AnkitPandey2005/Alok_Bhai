const Message = require('../models/Message.model');
const User = require('../models/User.model');
const Appointment = require('../models/Appointment.model');

module.exports = {
    getMessagesPage: async (req, res) => {
        try {
            // Logic: Get users who have an appointment with current user
            // 1. Find all appointments where user is patient or doctor
            const role = req.user.role;
            const query = role === 'doctor' ? { doctor: req.user._id } : { patient: req.user._id };

            // Get unique related user IDs
            // Note: distinct might not be easiest to sort by most recent, but for MVP it's okay.
            // Better: Find unique IDs from appointments
            const relatedField = role === 'doctor' ? 'patient' : 'doctor';
            const relatedIds = await Appointment.find(query).distinct(relatedField);

            // Fetch contact details
            const contacts = await User.find({ _id: { $in: relatedIds } });

            // Check if specific chat is requested
            const activeChatId = req.query.chat;
            let activeChat = null;
            let messages = [];

            if (activeChatId && activeChatId !== 'undefined') {
                activeChat = await User.findById(activeChatId);
                // Fetch messages
                messages = await Message.find({
                    $or: [
                        { sender: req.user._id, receiver: activeChatId },
                        { sender: activeChatId, receiver: req.user._id }
                    ]
                }).sort({ createdAt: 1 });
            }

            res.render('pages/messages', {
                layout: 'layouts/dashboard',
                user: req.user,
                contacts,
                activeChat,
                messages
            });
        } catch (err) {
            console.error(err);
            res.redirect('/patient/dashboard');
        }
    },

    getMessagesApi: async (req, res) => {
        // ... (Keep existing API if needed for JS polling/updates) ... 
        // For MVP View rendering is primary
        // But reusing logic is good.
    },

    sendMessageApi: async (req, res) => {
        const { receiverId, content } = req.body;
        // If coming from form submit (non-ajax fallback)
        try {
            await Message.create({
                sender: req.user._id,
                receiver: receiverId,
                content
            });
            // Redirect back to chat
            const prefix = req.user.role === 'doctor' ? '/doctor' : '/patient';
            res.redirect(`${prefix}/messages?chat=${receiverId}`);
        } catch (err) {
            console.error(err);
            res.redirect('back');
        }
    }
};
