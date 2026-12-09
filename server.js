// ===================================
// ENVIRONMENT VARIABLES
// ===================================

require('dotenv').config({ path: './config/.env' });


// ===================================
// DEPENDENCIES
// ===================================

const express = require('express');
const mongoose = require('mongoose');
const passport = require('passport');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');
const flash = require('express-flash');
const methodOverride = require('method-override');


// ===================================
// CONFIGURATIONS, ROUTES & MIDDLEWARE
// ===================================

const connectDB = require('./config/database');
const mainRoutes = require('./routes/main');
const donationRoutes = require('./routes/donations');
const apiRoutes = require('./routes/api');
const errorHandler = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');
const { generateToken } = require('./middleware/csrf');


// ===================================
// APPLICATION SETUP
// ===================================

const app = express();
const PORT = process.env.PORT || 8500;

// Configure Passport
require('./config/passport')(passport);

// Connect to MongoDB
connectDB();

// Configure template engine
app.set('view engine', 'ejs');

// Trust Render's proxy in production
if (process.env.NODE_ENV === 'production') {
   app.set('trust proxy', 1);
}

// ===================================
// GENERAL MIDDLEWARE
// ===================================

// Serve static files
app.use(express.static('public'));

// Parse incoming form and JSON data
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Enable PUT and DELETE requests from HTML forms
app.use(methodOverride('_method'));


// ===================================
// SESSION CONFIGURATION
// ===================================

app.use(session({
   // Protect the session ID cookie
   secret: process.env.SESSION_SECRET,

   // Avoid saving unchanged or empty sessions
   resave: false,
   saveUninitialized: false,

   // Store sessions in MongoDB
   store: MongoStore.create({
      clientPromise: mongoose.connection.asPromise()
         .then(connection => connection.getClient())
   }),

   // Session cookie settings
   cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24
   }
}));


// ===================================
// AUTHENTICATION
// ===================================

// Initialize Passport
app.use(passport.initialize());

// Restore authenticated user sessions
app.use(passport.session());

// Enable flash messages
app.use(flash());

// Make the authenticated user available to EJS
app.use((req, res, next) => {
   res.locals.user = req.user || null;
   next();
});


// ===================================
// APPLICATION ROUTES
// ===================================

// REST API routes
app.use('/api', apiLimiter, apiRoutes);

// Generate security tokens for website forms
app.use(generateToken);

// Use the donations router for URLs that start with /donations.
// Its /:id route becomes /donations/:id.
app.use('/donations', donationRoutes);

// Use the main router for pages like Home, Browse, and Profile.
app.use('/', mainRoutes);


// ===================================
// ERROR HANDLING
// ===================================

app.use(errorHandler);

// ===================================
// START SERVER
// ===================================

app.listen(PORT, () => {
   console.log(`Little Village's server is running on port ${PORT}`);
});