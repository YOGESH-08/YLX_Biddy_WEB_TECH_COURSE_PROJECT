"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCurrentUser = exports.logout = exports.login = exports.register = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const User_1 = __importDefault(require("../models/User"));
const formatUser = (user) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    regNo: user.regNo,
    roomNo: user.roomNo,
    block: user.block,
    phone: user.phone,
    campus: user.campus,
    upiId: user.upiId,
    showUpiId: user.showUpiId,
    likedProducts: user.likedProducts || [],
});
const register = async (req, res, next) => {
    try {
        const { name, email, password, regNo, roomNo, block, phone, campus } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Please provide all fields' });
        }
        const userExists = await User_1.default.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }
        if (!email.toLowerCase().endsWith('@vitstudent.ac.in')) {
            return res.status(400).json({ message: 'Only @vitstudent.ac.in emails are allowed' });
        }
        const salt = await bcryptjs_1.default.genSalt(10);
        const hashedPassword = await bcryptjs_1.default.hash(password, salt);
        const user = await User_1.default.create({
            name,
            email: email.toLowerCase(),
            password: hashedPassword,
            regNo,
            roomNo,
            block,
            phone,
            campus,
        });
        req.login(user, (err) => {
            if (err) {
                return next(err);
            }
            return res.status(201).json(formatUser(user));
        });
    }
    catch (error) {
        next(error);
    }
};
exports.register = register;
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide email and password' });
        }
        const user = await User_1.default.findOne({ email: email.toLowerCase() }).select('+password');
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        if (!user.password) {
            return res.status(401).json({ message: 'Please login with Google' });
        }
        const isMatch = await bcryptjs_1.default.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        req.login(user, (err) => {
            if (err) {
                return next(err);
            }
            return res.json(formatUser(user));
        });
    }
    catch (error) {
        next(error);
    }
};
exports.login = login;
const logout = (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        if (req.query.noredirect) {
            return res.json({ message: 'Logged out successfully' });
        }
        return res.redirect(process.env.CLIENT_URL || 'http://localhost:3000');
    });
};
exports.logout = logout;
const getCurrentUser = (req, res) => {
    if (!req.user) {
        return res.status(401).json({ message: 'Authentication required' });
    }
    return res.json(formatUser(req.user));
};
exports.getCurrentUser = getCurrentUser;
