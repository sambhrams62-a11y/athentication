const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// 1. Register Route (POST /register)
router.post('/register', authController.register);

// 2. Sign Up Route (POST /signup)
router.post('/signup', authController.signup);

// 3. Login Route (POST /login)
router.post('/login', authController.login);

// Bonus: Protected Profile Route (GET /profile)
router.get('/profile', protect, authController.getProfile);

module.exports = router;
