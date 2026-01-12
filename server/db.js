const mongoose = require('mongoose');
const mongoURL = 'mongodb://localhost:27017/careconnect' // Connection URL for local MongoDB

// Establish connection to MongoDB
mongoose.connect(mongoURL)

const db = mongoose.connection // Object to handle connection events

// Event listeners for database connection status
db.on('connected', () => { console.log('MongoDB is connected') })
db.on('error', () => { console.log('MongoDB connection error') })
db.on('disconnected', () => { console.log('MongoDB is disconnected') })

module.exports = db
