// Load environment variables
require('dotenv').config({ path: './config/.env' });

// Import dependencies and routes
const express = require('express');
const mongoose = require('mongoose');
const passport = require('passport');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');
const flash = require('express-flash');
const methodOverride = require('method-override');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Import routes and configurations
const mainRoutes = require('./routes/main');
const connectDB = require('./config/database');

// Configure Passport
require('./config/passport')(passport);

// Connect to MongoDB
connectDB();

// Configure server port
const PORT = process.env.PORT || 8500;

// Configure template engine
app.set('view engine', 'ejs');

// Middleware
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Enable PUT and DELETE requests from HTML forms
app.use(methodOverride('_method'));

// Trust Render's proxy in production
if (process.env.NODE_ENV === 'production') {
   app.set('trust proxy', 1);
}

// Configure session storage
app.use(session({
   //Signs our session ID cookie to protect against tampering.
   secret: process.env.SESSION_SECRET,
   //Avoids unnecessarily saving unchanged sessions
   resave: false,
   //Avoids storing empty, unmodified sessions. 
   saveUninitialized: false,
   //Stores sessions in MongoDB instead of server memory. 
   store: MongoStore.create({
      clientPromise: mongoose.connection.asPromise()
         .then(connection => connection.getClient())
   }),

   cookie: {
      //Prevents frontend JS from reading the session cookie. 
      httpOnly: true,
      //requires HTTPS in production. 
      secure: process.env.NODE_ENV === 'production',
      //Helps protect against cross-site request attacks.
      sameSite: 'lax',
      //Sets the cookie lifetime to 24hrs. 
      maxAge: 1000 * 60 * 60 * 24
   }
}));

// Passport authentication middleware
app.use(passport.initialize()); //Initializes Passport
app.use(passport.session()); //Allows passport to restore user authentication from an existing session. 

// Enable flash messages
app.use(flash());

// Make the authenticated user available to EJS
app.use((req, res, next) => {
   res.locals.user = req.user || null;
   next();
});

// Register routes
app.use('/', mainRoutes);

// Global error-handling middleware
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
   console.log(`Little Village's server is running on port ${PORT}`);
});