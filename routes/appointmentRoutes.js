const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const jwt = require('jsonwebtoken');
const JWT_SECRET = 'your_jwt_secret';

// Middleware to check if user is authenticated (using JWT)
const authenticateToken = (req, res, next) => {
    // Get token from header and remove 'Bearer '
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(403).json({ message: 'Access denied.' });

    // Verify token
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ message: 'Invalid token' });
        req.user = user;
        next();
    });
};

// 5. POST /appointments/book
// Protected Route: Book a new appointment (Patient only)
router.post('/book', authenticateToken, async (req, res) => {
    try {
        // Verification: Check if user is a patient
        if (req.user.role !== 'patient') {
            return res.status(403).json({ message: 'Only patients can book appointments' });
        }
        const { doctorId, date } = req.body;

        // Create new appointment object
        const appointment = new Appointment({
            doctorId,
            patientId: req.user.id,
            date: new Date(date),
            status: 'pending' // Initial status
        });

        // Save appointment to database
        await appointment.save();
        res.status(201).json(appointment);
    } catch (err) {
        res.status(500).json({ error: 'Server Error' });
    }
});

// 6. GET /appointments/my
// Protected Route: Get appointments for the logged-in user
router.get('/my', authenticateToken, async (req, res) => {
    try {
        let query = {};
        if (req.user.role === 'patient') {
            query.patientId = req.user.id; // Filter by patient ID
        } else if (req.user.role === 'doctor') {
            // Logic can be expanded here to finding doctor profile id
            // For now, defaulting logic for patients as per primary requirement
            query.patientId = req.user.id;
        }

        const appointments = await Appointment.find(query)
            .populate('doctorId') // Populate doctor details
            .populate('patientId', '-password'); // Populate patient details

        res.json(appointments);
    } catch (err) {
        res.status(500).json({ error: 'Server Error' });
    }
});

// 15. GET /appointments/today
// Protected Route: Get appointments scheduled for today
router.get('/today', authenticateToken, async (req, res) => {
    try {
        // Define start and end of the current day
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        const end = new Date();
        end.setHours(23, 59, 59, 999);

        // Find appointments within today's range
        const appointments = await Appointment.find({
            date: { $gte: start, $lte: end }
        }).populate('patientId', '-password').populate('doctorId');

        res.json(appointments);
    } catch (err) {
        res.status(500).json({ error: 'Server Error' });
    }
});

// 7. PUT /appointments/status/:id
// Protected Route: Update appointment status (Doctor only)
router.put('/status/:id', authenticateToken, async (req, res) => {
    try {
        // Verification: Check if user is a doctor
        if (req.user.role !== 'doctor') {
            return res.status(403).json({ message: 'Access denied. Doctors only.' });
        }

        const { status } = req.body; // New status (approved/rejected)
        const appointment = await Appointment.findByIdAndUpdate(
            req.params.id,
            { status: status },
            { new: true } // Return the updated document
        );
        res.json(appointment);
    } catch (err) {
        res.status(500).json({ error: 'Server Error' });
    }
});

// 8. DELETE /appointments/:id (Protected, Patient)
router.delete('/:id', authenticateToken, async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id);
        if (!appointment) return res.status(404).json({ message: 'Not found' });

        if (req.user.id !== appointment.patientId.toString()) {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        // Logic check: prevent delete if completed or past
        if (appointment.status === 'completed' || appointment.date < new Date()) {
            return res.status(400).json({ message: 'Cannot cancel completed or past appointment' });
        }

        await Appointment.findByIdAndDelete(req.params.id);
        res.json({ message: 'Appointment cancelled' });
    } catch (err) {
        res.status(500).json({ error: 'Server Error' });
    }
});

module.exports = router;
