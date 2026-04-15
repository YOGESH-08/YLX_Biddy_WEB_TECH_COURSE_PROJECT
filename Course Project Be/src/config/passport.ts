import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import User, { IUser } from '../models/User';
import dotenv from 'dotenv';

dotenv.config();

passport.serializeUser((user: any, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID || 'mock_client_id',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'mock_client_secret',
      callbackURL: process.env.GOOGLE_CALLBACK_URL || '/auth/google/callback',
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0].value;

        // Only allow organization emails ending with @vitstudent.ac.in
        if (!email || !email.toLowerCase().endsWith('@vitstudent.ac.in')) {
          return done(null, false, { message: 'invalid_domain' });
        }

        // Prefer lookup by googleId, fallback to email
        let existingUser = await User.findOne({ googleId: profile.id });
        if (!existingUser) {
          existingUser = await User.findOne({ email });
        }

        if (existingUser) {
          // Ensure googleId is stored
          if (!existingUser.googleId) {
            existingUser.googleId = profile.id;
            await existingUser.save();
          }
          return done(null, existingUser);
        }

        const newUser = await new User({
          googleId: profile.id,
          name: profile.displayName,
          email,
        }).save();
        done(null, newUser);
      } catch (err) {
        done(err as Error);
      }
    }
  )
);
