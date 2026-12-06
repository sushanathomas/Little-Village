// ===== EXPRESS ROUTER =====

const express = require('express');
const router = express.Router();


// ===== CONTROLLERS =====

const authController = require('../controllers/auth');
const donationsController = require('../controllers/donations');
const profileController = require('../controllers/profile');
const commentsController = require('../controllers/comments');
const requestsController = require('../controllers/requests');


// ===== MIDDLEWARE =====

const { ensureAuth, ensureGuest } = require('../middleware/auth');
const upload = require('../middleware/multer');
const { verifyToken } = require('../middleware/csrf');

const {
    loginLimiter,
    signupLimiter
} = require('../middleware/rateLimiter');


// ===== GET - PUBLIC ROUTES =====

// Display homepage
router.get('/', (req, res) => {
    res.render('index');
});

router.get('/about', (req, res) => {
    res.render('about');
});

// Display available donations, search and filters
router.get('/browse', donationsController.getDonations);

// Display individual donation details
router.get('/donations/:id', donationsController.getDonationDetails);


// ===== GET - GUEST ROUTES =====

// Display signup page
router.get('/signup', ensureGuest, (req, res) => {
    res.redirect('/?account=signup#home-account');
});

// Display login page
router.get('/login', ensureGuest, (req, res) => {
    res.redirect('/#home-account');
});


// ===== GET - PROTECTED ROUTES =====

// Display user dashboard
router.get('/dashboard', ensureAuth, donationsController.getDashboard);

// Display donation form
router.get('/donate', ensureAuth, (req, res) => {
    res.render('donate');
});

// Display donation editing form
router.get('/donations/:id/edit', ensureAuth, donationsController.getEditDonation);

// Display profile editing form
router.get('/profile/edit', ensureAuth, profileController.getEditProfile);


// ===== POST - AUTHENTICATION =====

// Register a new user
router.post('/signup', ensureGuest, signupLimiter, verifyToken, authController.postSignup);

// Authenticate user and establish session
router.post('/login', ensureGuest, loginLimiter, verifyToken, authController.postLogin);

// Log out user and destroy session
router.post('/logout', ensureAuth, verifyToken, authController.logout);


// ===== POST - CREATE =====

// Create a donation with optional image upload
router.post('/donate', ensureAuth, upload.single('image'), verifyToken, donationsController.createDonation);

// Create a comment
router.post('/donations/:id/comments', ensureAuth, verifyToken, commentsController.createComment);

// Create a donation request
router.post('/donations/:id/requests', ensureAuth, verifyToken, requestsController.createRequest);


// ===== PUT - UPDATE DONATIONS =====

// Update an existing donation
router.put('/donations/:id', ensureAuth, verifyToken, donationsController.updateDonation);

// Mark donation as claimed
router.put('/donations/:id/claim', ensureAuth, verifyToken, donationsController.markAsClaimed);


// ===== PUT - UPDATE PROFILE =====

// Update profile information and image
router.put('/profile', ensureAuth, upload.single('profileImage'), verifyToken, profileController.updateProfile);


// ===== PUT - UPDATE REQUESTS =====

// Accept donation request
router.put('/requests/:id/accept', ensureAuth, verifyToken, requestsController.acceptRequest);

// Decline donation request
router.put('/requests/:id/decline', ensureAuth, verifyToken, requestsController.declineRequest);

// Cancel donation request
router.put('/requests/:id/cancel', ensureAuth, verifyToken, requestsController.cancelRequest);

// Complete donation request
router.put('/requests/:id/complete', ensureAuth, verifyToken, requestsController.completeRequest);

// Update private pickup instructions
router.put('/requests/:id/pickup', ensureAuth, verifyToken, requestsController.updatePickupInstructions);


// ===== DELETE - REMOVE =====

// Delete an existing donation
router.delete('/donations/:id', ensureAuth, verifyToken, donationsController.deleteDonation);

// Delete a comment
router.delete('/comments/:id', ensureAuth, verifyToken, commentsController.deleteComment);

// Remove profile picture
router.delete('/profile/image', ensureAuth, verifyToken, profileController.removeProfilePicture);


// ===== EXPORT ROUTER =====

module.exports = router;