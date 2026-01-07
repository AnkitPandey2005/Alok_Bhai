const HealthRecord = require('../models/HealthRecord.model');

module.exports = {
    getHealthPage: async (req, res) => {
        try {
            // Fetch records sorted by date ascending for chart
            const records = await HealthRecord.find({ patient: req.user._id }).sort({ date: 1 });

            // Fetch records sorted descending for history table
            const recentRecords = await HealthRecord.find({ patient: req.user._id }).sort({ date: -1 }).limit(10);

            const healthData = {
                labels: records.map(r => r.date.toLocaleDateString()),
                heartRate: records.map(r => r.heartRate),
                bpSystolic: records.map(r => r.bloodPressure ? r.bloodPressure.systolic : null),
                bpDiastolic: records.map(r => r.bloodPressure ? r.bloodPressure.diastolic : null),
                weight: records.map(r => r.weight)
            };

            res.render('pages/health-tracking', {
                layout: 'layouts/dashboard',
                user: req.user,
                healthData,
                recentRecords
            });
        } catch (err) {
            console.error(err);
            res.redirect('/patient/dashboard');
        }
    },

    saveHealthData: async (req, res) => {
        try {
            const { heartRate, sysBP, diaBP, weight } = req.body;

            await HealthRecord.create({
                patient: req.user._id,
                heartRate: parseInt(heartRate),
                bloodPressure: {
                    systolic: parseInt(sysBP),
                    diastolic: parseInt(diaBP)
                },
                weight: parseInt(weight)
            });

            res.redirect('/patient/health');
        } catch (err) {
            console.error(err);
            res.redirect('/patient/health?error=true');
        }
    }
};
