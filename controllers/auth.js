const passport = require('passport');
const validator = require('validator');
const User = require('../models/User');

// Save flash messages before redirecting
const flashRedirect = (req, res, next, type, message, path) => {
    req.flash(type, message);

    return req.session.save((err) => {
        if (err) {
            return next(err);
        }

        return res.redirect(path);
    });
};

// Display signup page
const getSignup = (req, res) => {
    res.render('signup');
};

// Register a new user
const postSignup = async (req, res, next) => {
    try {
        const { userName, email, password, confirmPassword } = req.body || {};

        // Validate registration information
        if (
            typeof userName !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            typeof confirmPassword !== 'string'
        ) {
            return flashRedirect(req, res, next, 'errors',
                'Please complete all fields.', '/signup');
        }

        // Validate username
        if (!userName.trim() || userName.trim().length > 80) {
            return flashRedirect(req, res, next, 'errors',
                'Please enter a name between 1 and 80 characters.', '/signup');
        }

        if (!validator.isEmail(email.trim())) {
            return flashRedirect(req, res, next, 'errors',
                'Please enter a valid email address.', '/signup');
        }

        if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
            return flashRedirect(req, res, next, 'errors',
                'Password must be at least 8 characters and no more than 72 bytes.',
                '/signup');
        }

        if (password !== confirmPassword) {
            return flashRedirect(req, res, next, 'errors',
                'Passwords do not match.', '/signup');
        }

        // Check for an existing account
        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return flashRedirect(req, res, next, 'errors',
                'Unable to register with this email.', '/signup');
        }

        // Create user account
        await User.create({
            userName: userName.trim(),
            email: normalizedEmail,
            password: password
        });

        return flashRedirect(req, res, next, 'success',
            'Account created successfully. Please log in.', '/login');

    } catch (err) {
        if (err.code === 11000) {
            return flashRedirect(req, res, next, 'errors',
                'Unable to register with this email.', '/signup');
        }

        console.error(err);
        res.status(500).send('Unable to create account. Please try again.');
    }
};

// Display login page
const getLogin = (req, res) => {
    res.render('login');
};

// Authenticate user and handle login results
const postLogin = (req, res, next) => {
    const { email, password } = req.body || {};

    // Validate login information
    if (
        typeof email !== 'string' ||
        typeof password !== 'string' ||
        !validator.isEmail(email.trim()) ||
        !password ||
        Buffer.byteLength(password, 'utf8') > 72
    ) {
        return flashRedirect(req, res, next, 'error',
            'Invalid email or password.', '/login');
    }

    // Normalize email before authentication
    req.body.email = email.trim().toLowerCase();

    passport.authenticate('local', (err, user, info) => {

        // Handle unexpected authentication errors
        if (err) {
            return next(err);
        }

        // Handle invalid login credentials
        if (!user) {
            return flashRedirect(req, res, next, 'error',
                'Invalid email or password.', '/login');
        }

        // Establish an authenticated session
        req.logIn(user, (err) => {
            if (err) {
                return next(err);
            }

            return res.redirect('/browse');
        });

    })(req, res, next);
};

// End authenticated session
const logout = (req, res, next) => {
    //Removes the authenticated users. 
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        //Removes a users session. 
        req.session.destroy((err) => {
            if (err) {
                return next(err);
            }

            res.clearCookie('connect.sid');
            res.redirect('/');
        });
    });
};

// Export authentication functions
module.exports = {
    getSignup,
    postSignup,
    getLogin,
    postLogin,
    logout
};