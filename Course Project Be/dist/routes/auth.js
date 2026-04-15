"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const passport_1 = __importDefault(require("passport"));
const authController_1 = require("../controllers/authController");
const router = express_1.default.Router();
// @route POST /auth/register
router.post('/register', authController_1.register);
// @route POST /auth/login
router.post('/login', authController_1.login);
// Auth with Google
// @route GET /auth/google
router.get('/google', passport_1.default.authenticate('google', { scope: ['profile', 'email'] }));
// Google auth callback
// @route GET /auth/google/callback
router.get('/google/callback', passport_1.default.authenticate('google', {
    failureRedirect: `${process.env.CLIENT_URL || 'http://localhost:3000'}/auth/error?reason=invalid_domain`,
}), (req, res) => {
    // Successful authentication, redirect to client.
    res.redirect(process.env.CLIENT_URL || 'http://localhost:3000');
});
// Logout User
// @route GET /auth/logout
router.get('/logout', authController_1.logout);
// Get Current User
// @route GET /auth/current_user
router.get('/current_user', authController_1.getCurrentUser);
exports.default = router;
