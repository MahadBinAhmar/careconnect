const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// 1. POST /auth/register
// Route to register a new user
router.post('/register', async (req, res) => {
    try {
        const data = req.body // Get data from request body

        // Create a new user instance using the mongoose model
        const newUser = new User(data);

        // Save the new user to the database
        const response = await newUser.save();
        console.log('User data saved successfully');

        // Prepare payload for JWT
        const payload = {
            id: response.id,
            username: response.username,
            role: response.role // Include role in token payload
        }

        // Generate JWT Token
        const token = jwt.sign(payload, 'your_jwt_secret', { expiresIn: '1h' }); // Token expires in 1 hour
        console.log("Generated Token:", token);

        res.status(200).json({ response: response, token: token });

    } catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
})

// 2. POST /auth/login
// Route to login an existing user
router.post('/login', async (req, res) => {
    try {
        // Extract username and password from request body
        const { username, password } = req.body;

        // Find the user by username
        const user = await User.findOne({ username: username });

        // If user does not exist or password does not match, return unauthorized error
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ error: 'Invalid username or password' });
        }

        // Generate JWT Token
        const payload = {
            id: user.id,
            username: user.username,
            role: user.role
        }
        const token = jwt.sign(payload, 'your_jwt_secret', { expiresIn: '1h' });

        // Return token in the response
        res.json({ token })
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

module.exports = router;
