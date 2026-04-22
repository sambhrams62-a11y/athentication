const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const authRoutes = require('./routes/authRoutes');

// Load environment variables
dotenv.config();

const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

// Connect to MongoDB
// mongoose connected without deprecated options based on Mongoose v6+ default
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch((err) => console.error('MongoDB connection error:', err));

// Routes
// Prefix all authentication routes with /api/auth or just at the root as requested
// The prompt asked for: /register, /signup, /login. 
// So let's mount them at the root to match the direct request:
app.use('/', authRoutes);

// Default Route
app.get('/', (req, res) => {
    res.send('Authentication System Backend is Running');
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
