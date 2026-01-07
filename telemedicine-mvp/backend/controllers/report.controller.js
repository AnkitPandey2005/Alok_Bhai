const MedicalReport = require('../models/MedicalReport.model');

module.exports = {
    // Get all reports for the logged in patient
    getReports: async (req, res) => {
        try {
            const reports = await MedicalReport.find({ patient: req.user._id }).sort({ createdAt: -1 });
            res.render('pages/reports', {
                layout: 'layouts/dashboard',
                user: req.user,
                reports: reports,
                success: req.query.success
            });
        } catch (err) {
            console.error(err);
            res.redirect('/patient/dashboard');
        }
    },

    // Upload a new report
    uploadReport: async (req, res) => {
        try {
            if (!req.file) {
                return res.redirect('/patient/reports');
            }

            await MedicalReport.create({
                patient: req.user._id,
                title: req.body.title,
                type: req.body.type,
                fileUrl: req.file.path, // Cloudinary URL
                status: 'pending'
            });

            res.redirect('/patient/reports?success=true');
        } catch (err) {
            console.error(err);
            res.redirect('/patient/reports?error=true');
        }
    }
};
