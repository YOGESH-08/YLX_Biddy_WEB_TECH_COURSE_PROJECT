"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkBanned = exports.ensureAdmin = exports.ensureGuest = exports.ensureAuth = void 0;
const ensureAuth = (req, res, next) => {
    if (req.isAuthenticated()) {
        return next();
    }
    return res.status(401).json({ message: 'Authentication required' });
};
exports.ensureAuth = ensureAuth;
const ensureGuest = (req, res, next) => {
    if (req.isAuthenticated()) {
        return res.status(400).json({ message: 'You are already authenticated' });
    }
    return next();
};
exports.ensureGuest = ensureGuest;
const ensureAdmin = (req, res, next) => {
    if (req.isAuthenticated() && req.user.role === 'admin') {
        return next();
    }
    return res.status(403).json({ message: 'Access denied. Admins only.' });
};
exports.ensureAdmin = ensureAdmin;
const checkBanned = (req, res, next) => {
    if (req.isAuthenticated() && req.user.isBanned) {
        return res.status(403).json({ message: 'Your account has been banned due to policy violations.' });
    }
    return next();
};
exports.checkBanned = checkBanned;
