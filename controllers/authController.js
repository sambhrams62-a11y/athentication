const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// 1. Register Route (/register)
// Accepts: name, email, password
exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Basic validation for input
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Please provide name, email and password' });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Generate salt and hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create new user in the database
        const user = new User({
            name,
            email,
            password: hashedPassword
        });

        await user.save();

        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Server side error during registration' });
    }
};

// 2. Sign Up Route (/signup)
// Accepts: email, password
// Requirement: minimal fields, check if exists, if not, create new user.
exports.signup = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Ensure both fields exist
        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide email and password' });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash the password securely
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create new user with minimal details
        // Since name is required in schema, assign a default name or handle it dynamically
        const user = new User({
            name: 'Default User', 
            email,
            password: hashedPassword
        });

        await user.save();

        res.status(201).json({ message: 'User signed up successfully' });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ message: 'Server side error during signup' });
    }
};

// 3. Login Route (/login)
// Accepts: email, password
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide email and password' });
        }

        // Check if user exists in the DB
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Compare the hashed password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials. Incorrect password.' });
        }

        // Successful validation - generate JWT
        const payload = {
            user: {
                id: user._id
            }
        };

        // Token expires in 1 hour
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.status(200).json({
            message: 'Login successful',
            token
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server side error during login' });
    }
};

// Bonus: Protected profile route handler
exports.getProfile = async (req, res) => {
    try {
        // Find user by ID (excluding the password from being returned)
        const user = await User.findById(req.user.id).select('-password');
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        res.status(200).json({ user });
    } catch (error) {
        console.error('Profile endpoint error:', error);
        res.status(500).json({ message: 'Server side error fetching profile' });
    }
};
