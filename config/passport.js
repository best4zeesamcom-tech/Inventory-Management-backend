const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const Employee = require('../models/Employee');
const dotenv = require('dotenv');
dotenv.config();

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL,
    scope: ['profile', 'email']
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      // Check if user exists
      let employee = await Employee.findOne({ googleId: profile.id });
      
      if (!employee) {
        // Create new user
        employee = new Employee({
          googleId: profile.id,
          name: profile.displayName,
          email: profile.emails[0].value,
          // Set default role or get from Google if available
          role: 'staff',
          // You might want to add other default fields
          assignedShowroom: 'A'
        });
        
        await employee.save();
      }
      
      return done(null, employee);
    } catch (err) {
      return done(err, null);
    }
  }
));

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await Employee.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});