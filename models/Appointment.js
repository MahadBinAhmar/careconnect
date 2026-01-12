const mongoose = require('mongoose');

// Define Appointment Schema
const appointmentSchema = new mongoose.Schema({
    doctorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Doctor', // Reference to the Doctor model
        required: true
    },
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Reference to the User (Patient) model
        required: true
    },
    date: {
        type: Date,
        required: true,
        default: Date.now // Default to current time if not specified
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'completed'], // Allowed status values
        default: 'pending' // Default status is pending
    }
});

const Appointment = mongoose.model('Appointment', appointmentSchema);
module.exports = Appointment;
