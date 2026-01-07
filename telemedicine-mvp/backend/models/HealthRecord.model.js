const mongoose = require('mongoose');

const healthRecordSchema = new mongoose.Schema({
    patient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    heartRate: Number,
    bloodPressure: {
        systolic: Number,
        diastolic: Number
    },
    temperature: Number,
    weight: Number,
    date: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('HealthRecord', healthRecordSchema);
