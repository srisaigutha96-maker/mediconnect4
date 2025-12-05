const jwt = require('jsonwebtoken');
const { config } = require('../config/env');

const authMiddleware = async (req, res, next) => {
    try {
        // Get token from header
        const token = req.header('Authorization')?.replace('Bearer ', '');

        if (!token) {
            return res.status(401).json({ message: 'No token, authorization denied' });
        }

        // Verify token
        const secret = config.jwtSecret;
        const decoded = jwt.verify(token, secret);
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Token is not valid' });
    }
};

// Role-based authorization middleware
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !req.user.role) {
            return res.status(403).json({
                message: 'Access denied: User role not found in token',
                receivedRole: req.user?.role || 'none',
                requiredRoles: roles
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                message: 'Access denied: Insufficient permissions',
                receivedRole: req.user.role,
                requiredRoles: roles
            });
        }

        next();
    };
};

module.exports = { authMiddleware, authorize, protect: authMiddleware };
