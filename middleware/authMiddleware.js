const jwt = require('jsonwebtoken');

// Middleware to protect routes and verify JWT token
exports.protect = (req, res, next) => {
    // Look for token in header (either Authorization: Bearer <token> or direct x-auth-token)
    let token = req.header('Authorization');

    // Extract Bearer token if format is 'Bearer <token>'
    if (token && token.startsWith('Bearer ')) {
        token = token.split(' ')[1];
    } else if (!token) {
        token = req.header('x-auth-token');
    }

    // Check if token doesn't exist
    if (!token) {
        return res.status(401).json({ message: 'No token, authorization denied' });
    }

    try {
        // Verify token using JWT_SECRET
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Attach decoded user information to the request object
        req.user = decoded.user;
        next();
    } catch (err) {
        res.status(401).json({ message: 'Token is not valid' });
    }
};
