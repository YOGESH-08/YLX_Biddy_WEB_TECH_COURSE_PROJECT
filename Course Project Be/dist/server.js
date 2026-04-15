"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const express_session_1 = __importDefault(require("express-session"));
const passport_1 = __importDefault(require("passport"));
const db_1 = __importDefault(require("./config/db"));
const redisSessionStore_1 = require("./config/redisSessionStore");
const auth_1 = __importDefault(require("./routes/auth"));
const products_1 = __importDefault(require("./routes/products"));
const userRoutes_1 = __importDefault(require("./routes/userRoutes"));
const adminRoutes_1 = __importDefault(require("./routes/adminRoutes"));
const rentRoutes_1 = __importDefault(require("./routes/rentRoutes"));
const moderationRoutes_1 = __importDefault(require("./routes/moderationRoutes"));
const rateLimiter_1 = require("./middleware/rateLimiter");
// Load env vars
dotenv_1.default.config();
// Passport config
require("./config/passport");
(0, db_1.default)();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';
const clientOrigins = (process.env.CLIENT_URL || 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
// Middleware
app.set('trust proxy', 1);
app.use(express_1.default.json());
app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        if (!origin || clientOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS'));
    },
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    credentials: true 
}));
app.use((0, helmet_1.default)());
app.use((0, morgan_1.default)('dev'));
// Session
app.use((0, express_session_1.default)({
    secret: process.env.SESSION_SECRET || 'keyboard cat',
    resave: false,
    saveUninitialized: false,
    store: new redisSessionStore_1.RedisSessionStore(),
    cookie: {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'none' : 'lax',
        maxAge: 1000 * 60 * 60 * 24 * 7,
    },
}));
// Passport middleware
app.use(passport_1.default.initialize());
app.use(passport_1.default.session());
// Routes
app.use('/auth', auth_1.default);
app.use('/products', products_1.default);
app.use('/user', userRoutes_1.default);
app.use('/admin', adminRoutes_1.default);
app.use('/rent', rentRoutes_1.default);
app.use('/moderation', moderationRoutes_1.default);
// Global Rate Limiter (Example: 100 requests per 15 mins)
app.use((0, rateLimiter_1.rateLimiter)(100, 15 * 60));
// Test Route
app.get('/', (req, res) => {
    res.json({ message: 'YLX-Biddy Backend is running!' });
});
// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
