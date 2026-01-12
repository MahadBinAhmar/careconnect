const mongoose = require('mongoose');

// Define Doctor Schema
const doctorSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Reference to the User model
        required: true,
        unique: true
    },
    specialization: {
        type: String,
        required: true
    },
    experience: {
        type: Number,
        required: true
    },
    fees: {
        type: Number,
        required: true
    },
    hospital: {
        type: String,
        required: true
    },
    availability: {
        type: String,
        default: 'Not specified' // e.g., "Mon-Fri 9am-5pm"
    }
});

const Doctor = mongoose.model('Doctor', doctorSchema);
module.exports = Doctor;
