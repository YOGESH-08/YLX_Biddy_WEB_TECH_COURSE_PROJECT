import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import session from 'express-session';
import passport from 'passport';
import connectDB from './config/db';
import redis from './config/redis';
import { RedisSessionStore } from './config/redisSessionStore';
import authRoutes from './routes/auth';
import productRoutes from './routes/products';
import userRoutes from './routes/userRoutes';
import adminRoutes from './routes/adminRoutes';
import rentRoutes from './routes/rentRoutes';
import moderationRoutes from './routes/moderationRoutes';
import { rateLimiter } from './middleware/rateLimiter';

// Load env vars
dotenv.config();

// Passport config
import './config/passport';

connectDB();

const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';
const clientOrigins = (process.env.CLIENT_URL || 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// Middleware
app.set('trust proxy', 1);
app.use(express.json());
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || clientOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Origin not allowed by CORS'));
  },
  methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
  credentials: true // allow session cookie from browser to pass through
}));
app.use(helmet());
app.use(morgan('dev'));

// Session
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'keyboard cat',
    resave: false,
    saveUninitialized: false,
    store: new RedisSessionStore(),
    cookie: {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
      maxAge: 1000 * 60 * 60 * 24 * 7,
    },
  })
);

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Routes
app.use('/auth', authRoutes);
app.use('/products', productRoutes);
app.use('/user', userRoutes);
app.use('/admin', adminRoutes);
app.use('/rent', rentRoutes);
app.use('/moderation', moderationRoutes);

// Global Rate Limiter (Example: 100 requests per 15 mins)
app.use(rateLimiter(100, 15 * 60));

// Test Route
app.get('/', (req, res) => {
  res.json({ message: 'YLX-Biddy Backend is running!' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
