const express = require('express')
const app = express()
const db = require('./db') // Import database connection
const passport = require('./passport');
const bodyParser = require('body-parser');

app.use(bodyParser.json()); // Middleware to parse JSON request body
const PORT = process.env.PORT || 3000;

// Middleware Function to Log Requests
const logRequest = (req, res, next) => {
    console.log(`[${new Date().toLocaleString()}] Request Made to: ${req.originalUrl}`);
    next(); // Move to the next phase/middleware
}
app.use(logRequest);

app.use(passport.initialize()); // Initialize Passport for authentication
// Middleware to use local strategy for authentication (session disabled)
const localAuthMiddleware = passport.authenticate('local', { session: false })

app.get('/', (req, res) => {
    res.send('Welcome to CareConnect API');
})

// Import Route Files
const authRoutes = require('../routes/authRoutes');
const doctorRoutes = require('../routes/doctorRoutes');
const appointmentRoutes = require('../routes/appointmentRoutes');
const adminRoutes = require('../routes/adminRoutes');
const feedbackRoutes = require('../routes/feedbackRoutes');

// Use Routes
app.use('/auth', authRoutes); // Authentication routes
app.use('/doctors', doctorRoutes); // Doctor related routes
app.use('/appointments', appointmentRoutes); // Appointment management routes
app.use('/admin', adminRoutes); // Admin administrative routes
app.use('/feedback', feedbackRoutes); // Feedback and rating routes

app.listen(PORT, () => {
    console.log('Listening on port 3000');
})
