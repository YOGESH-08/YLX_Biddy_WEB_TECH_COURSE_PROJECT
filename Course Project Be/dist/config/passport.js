"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const passport_1 = __importDefault(require("passport"));
const passport_google_oauth20_1 = require("passport-google-oauth20");
const User_1 = __importDefault(require("../models/User"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
passport_1.default.serializeUser((user, done) => {
    done(null, user.id);
});
passport_1.default.deserializeUser(async (id, done) => {
    try {
        const user = await User_1.default.findById(id);
        done(null, user);
    }
    catch (err) {
        done(err, null);
    }
});
passport_1.default.use(new passport_google_oauth20_1.Strategy({
    clientID: process.env.GOOGLE_CLIENT_ID || 'mock_client_id',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'mock_client_secret',
    callbackURL: process.env.GOOGLE_CALLBACK_URL || '/auth/google/callback',
}, async (accessToken, refreshToken, profile, done) => {
    try {
        const email = profile.emails?.[0].value;
        // Only allow organization emails ending with @vitstudent.ac.in
        if (!email || !email.toLowerCase().endsWith('@vitstudent.ac.in')) {
            return done(null, false, { message: 'invalid_domain' });
        }
        // Prefer lookup by googleId, fallback to email
        let existingUser = await User_1.default.findOne({ googleId: profile.id });
        if (!existingUser) {
            existingUser = await User_1.default.findOne({ email });
        }
        if (existingUser) {
            // Ensure googleId is stored
            if (!existingUser.googleId) {
                existingUser.googleId = profile.id;
                await existingUser.save();
            }
            return done(null, existingUser);
        }
        const newUser = await new User_1.default({
            googleId: profile.id,
            name: profile.displayName,
            email,
        }).save();
        done(null, newUser);
    }
    catch (err) {
        done(err);
    }
}));
