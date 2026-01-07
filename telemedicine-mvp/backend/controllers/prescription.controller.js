const Prescription = require('../models/Prescription.model');

module.exports = {
    getMyPrescriptions: async (req, res) => {
        try {
            const prescriptions = await Prescription.find({ patient: req.user._id })
                .populate('doctor', 'name specialty')
                .sort({ date: -1 });

            res.render('pages/prescriptions', {
                layout: 'layouts/dashboard', // Fixed layout path just in case
                user: req.user,
                prescriptions
            });
        } catch (err) {
            console.error(err);
            res.redirect('/patient/dashboard');
        }
    },

    // For Doctors to create a prescription
    createPrescription: async (req, res) => {
        try {
            const { patientId, medicines, notes } = req.body;
            // medicines expected as array of objects or JSON string if from simple form
            // For MVP simpler handling:

            let medicinesList = [];
            if (typeof medicines === 'string') {
                medicinesList = JSON.parse(medicines);
            } else {
                medicinesList = medicines;
            }

            await Prescription.create({
                patient: patientId,
                doctor: req.user._id,
                medicines: medicinesList,
                notes
            });

            res.redirect('/doctor/patients?success=true');
        } catch (err) {
            console.error(err);
            res.redirect('/doctor/dashboard?error=true');
        }
    }
};
