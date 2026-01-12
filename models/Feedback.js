const mongoose = require('mongoose');

// Define Feedback Schema
const feedbackSchema = new mongoose.Schema({
    doctorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Doctor', // Reference to the Doctor
        required: true
    },
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Reference to the Patient (User)
        required: true
    },
    rating: {
        type: Number,
        required: true,
        min: 1, // Minimum rating
        max: 5 // Maximum rating
    },
    comment: {
        type: String, // Comment body
        required: true
    },
    date: {
        type: Date,
        default: Date.now // Default to current date
    }
});

const Feedback = mongoose.model('Feedback', feedbackSchema);
module.exports = Feedback;
