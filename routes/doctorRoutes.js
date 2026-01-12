const express = require('express');
const router = express.Router();
const Doctor = require('../models/Doctor');
const User = require('../models/User');

// Middleware to check if user is authenticated (using JWT)
const jwt = require('jsonwebtoken');
const JWT_SECRET = 'your_jwt_secret';

const authenticateToken = (req, res, next) => {
    // Get token from Authorization header and remove 'Bearer ' prefix
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(403).json({ message: 'Access denied.' });

    // Verify the token
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ message: 'Invalid token' });
        req.user = user; // Attach user info to request object
        next();
    });
};

// 3. GET /doctors
// Public API to retrieve a list of all doctors
router.get('/', async (req, res) => {
    try {
        // Find all doctors and populate user details (excluding password)
        const doctors = await Doctor.find().populate('userId', '-password');
        res.json(doctors);
    } catch (err) {
        res.status(500).json({ error: 'Server Error' });
    }
});

// 11. GET /doctors/search
// Public API to search for doctors based on query parameters
router.get('/search', async (req, res) => {
    try {
        const { spec } = req.query; // Get specialization from query string (e.g. ?spec=Cardiology)
        let query = {};
        if (spec) {
            query.specialization = spec; // Filter by specialization
        }
        const doctors = await Doctor.find(query).populate('userId', '-password');
        res.json(doctors);
    } catch (err) {
        res.status(500).json({ error: 'Server Error' });
    }
});

// 4. GET /doctors/:id
// Public API to retrieve a specific doctor's profile by ID
router.get('/:id', async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id).populate('userId', '-password');
        if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
        res.json(doctor);
    } catch (err) {
        res.status(500).json({ error: 'Server Error' });
    }
});

// 10. PUT /doctors/profile
// Protected Route: Updates doctor profile (Doctor role only)
router.put('/profile', authenticateToken, async (req, res) => {
    try {
        // Verification: Check if the logged-in user has the 'doctor' role
        if (req.user.role !== 'doctor') {
            return res.status(403).json({ message: 'Access denied. Doctors only.' });
        }

        const { specialization, fees, experience, hospital, availability } = req.body;

        // Find existing doctor profile associated with the logged-in user
        let doctor = await Doctor.findOne({ userId: req.user.id });

        if (!doctor) {
            // If profile doesn't exist, create a new one
            doctor = new Doctor({ userId: req.user.id, specialization, fees, experience, hospital, availability });
        } else {
            // Update fields if provided in the request body
            if (specialization) doctor.specialization = specialization;
            if (fees) doctor.fees = fees;
            if (experience) doctor.experience = experience;
            if (hospital) doctor.hospital = hospital;
            if (availability) doctor.availability = availability;
        }

        await doctor.save();
        res.json(doctor);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server Error' });
    }
});

module.exports = router;
