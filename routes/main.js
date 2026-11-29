// Import Express and initialize router
const express = require('express');
const router = express.Router();

// Import controllers
const donationsController = require('../controllers/donations');
const authController = require('../controllers/auth');

// Import authentication and image upload middleware
const { ensureAuth, ensureGuest } = require('../middleware/auth');
const upload = require('../middleware/multer');

// ===== PUBLIC ROUTES =====

// Display homepage
router.get('/', (req, res) => {
    res.render('index');
});

// Display available donations, including search and filters
router.get('/browse', donationsController.getDonations);

// ===== AUTHENTICATION ROUTES =====

// Display signup page for guests
router.get('/signup', ensureGuest, authController.getSignup);

// Validate registration information and create a new account
router.post('/signup', ensureGuest, authController.postSignup);

// Display login page for guests
router.get('/login', ensureGuest, authController.getLogin);

// Authenticate user credentials and establish a session
router.post('/login', ensureGuest, authController.postLogin);

// Log out the authenticated user and destroy their session
router.post('/logout', ensureAuth, authController.logout);

// ===== PROTECTED DONATION ROUTES =====

// Display donation form for authenticated users
router.get('/donate', ensureAuth, (req, res) => {
    res.render('donate');
});

// Verify authentication, process image upload, and create donation
router.post('/donate', ensureAuth, upload.single('image'), donationsController.createDonation);

// Export router
module.exports = router;