const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const jwt = require('jsonwebtoken');
const JWT_SECRET = 'your_jwt_secret';

// Middleware to check if user is authenticated (using JWT)
const authenticateToken = (req, res, next) => {
    // Get token from header
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(403).json({ message: 'Access denied.' });

    // Verify token
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ message: 'Invalid token' });
        req.user = user;
        next();
    });
};

// Middleware to check if the user is an Admin
const isAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next(); // User is admin, proceed
    } else {
        res.status(403).json({ message: 'Access denied. Admins only.' });
    }
}

// 9. GET /admin/all-users
// Protected Route: Retrieve list of all users (Admin only)
router.get('/all-users', authenticateToken, isAdmin, async (req, res) => {
    try {
        // Fetch all users but exclude the password field
        const users = await User.find({}, '-password');
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: 'Server Error' });
    }
});

// 14. DELETE /admin/user/:id
// Protected Route: Permanently delete a user and associated data (Admin only)
router.delete('/user/:id', authenticateToken, isAdmin, async (req, res) => {
    try {
        const userId = req.params.id;

        // Check if user exists
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        // Cascade Delete Logic: Clean up related data

        // 1. Delete all appointments where this user is the patient
        await Appointment.deleteMany({ patientId: userId });

        // 2. If the user is a Doctor, delete their Doctor Profile and associated data
        if (user.role === 'doctor') {
            const Doctor = require('../models/Doctor');
            const doctor = await Doctor.findOne({ userId: userId });
            if (doctor) {
                // Delete appointments where this doctor was the provider
                await Appointment.deleteMany({ doctorId: doctor._id });
                // Delete the doctor profile itself
                await Doctor.findByIdAndDelete(doctor._id);
            }
        }

        // Finally, delete the user account
        await User.findByIdAndDelete(userId);

        res.json({ message: 'User and related data deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server Error' });
    }
});

module.exports = router;
