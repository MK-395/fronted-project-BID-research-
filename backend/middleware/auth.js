const User = require('../models/User');

/**
 * Extract user from Bearer token
 */
const extractUserFromToken = async (req) => {
    try {
        const authHeader = req.headers['authorization'] || req.headers['Authorization'];
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return null;
        }
        const token = authHeader.substring(7);
        if (!token) {
            return null;
        }
        const user = await User.findById(token);
        return user;
    } catch (error) {
        console.error('Error extracting user from token:', error);
        return null;
    }
};

/**
 * Middleware to require admin role
 */
const requireAdmin = async (req, res, next) => {
    const user = await extractUserFromToken(req);
    if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: 'Access denied. Admin role required.' });
    }
    req.user = user;
    next();
};

/**
 * Middleware to require author role (authenticated author)
 */
const requireAuthor = async (req, res, next) => {
    const user = await extractUserFromToken(req);
    if (!user || user.role !== 'author') {
        return res.status(403).json({ message: 'Access denied. Author role required.' });
    }
    req.user = user;
    next();
};

/**
 * Middleware to require authentication (either admin or author)
 */
const requireAuth = async (req, res, next) => {
    const user = await extractUserFromToken(req);
    if (!user) {
        return res.status(401).json({ message: 'Not authorized. Please login.' });
    }
    req.user = user;
    next();
};

/**
 * Helper to check if user is admin or resource owner
 * Typically used within controller logic
 */
const isAdminOrOwner = (user, resourceAuthorId) => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    return user._id.toString() === resourceAuthorId.toString();
};

module.exports = {
    extractUserFromToken,
    requireAdmin,
    requireAuthor,
    requireAuth,
    isAdminOrOwner,
};
