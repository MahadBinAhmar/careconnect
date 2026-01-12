const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');
const Appointment = require('../models/Appointment');
const jwt = require('jsonwebtoken');
const JWT_SECRET = 'your_jwt_secret';

// Middleware to check if user is authenticated (using JWT)
const authenticateToken = (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(403).json({ message: 'Access denied.' });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ message: 'Invalid token' });
        req.user = user;
        next();
    });
};

// 12. POST /feedback/:doctorId
// Protected Route: Give feedback to a doctor (Patient only)
router.post('/:doctorId', authenticateToken, async (req, res) => {
    try {
        // Verification: Check if user is a patient
        if (req.user.role !== 'patient') {
            return res.status(403).json({ message: 'Only patients can give feedback' });
        }

        const { doctorId } = req.params;
        const { rating, comment } = req.body;

        // Validation: Ensure the patient has completed an appointment with this doctor
        const completedAppointment = await Appointment.findOne({
            patientId: req.user.id,
            doctorId: doctorId,
            status: 'completed'
        });

        if (!completedAppointment) {
            return res.status(400).json({ message: 'You can only review doctors you have visited (completed appointment).' });
        }

        // Create new feedback
        const feedback = new Feedback({
            doctorId,
            patientId: req.user.id,
            rating,
            comment
        });

        await feedback.save();
        res.json(feedback);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// 13. GET /feedback/:doctorId
// Public Route: Get all reviews for a specific doctor
router.get('/:doctorId', async (req, res) => {
    try {
        const { doctorId } = req.params;
        // Find feedbacks and populate patient username
        const feedbacks = await Feedback.find({ doctorId }).populate('patientId', 'username');
        res.json(feedbacks);
    } catch (err) {
        res.status(500).json({ error: 'Server Error' });
    }
});

module.exports = router;
