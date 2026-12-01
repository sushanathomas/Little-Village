// ===== EXPRESS ROUTER =====

const express = require('express');
const router = express.Router();


// ===== CONTROLLERS =====

const authController = require('../controllers/auth');
const donationsController = require('../controllers/donations');
const profileController = require('../controllers/profile');
const commentsController = require('../controllers/comments');
const requestsController = require('../controllers/requests');
const productsController = require('../controllers/products');


// ===== MIDDLEWARE =====

const { ensureAuth, ensureGuest } = require('../middleware/auth');
const upload = require('../middleware/multer');


// ===== GET - PUBLIC ROUTES =====

// Display homepage
router.get('/', (req, res) => {
    res.render('index');
});

// Display available donations, search and filters
router.get('/browse', donationsController.getDonations);

// Display individual donation details
router.get('/donations/:id', donationsController.getDonationDetails);

// Display external product catalog
router.get('/products', productsController.getProducts);


// ===== GET - GUEST ROUTES =====

// Display signup page
router.get('/signup', ensureGuest, authController.getSignup);

// Display login page
router.get('/login', ensureGuest, authController.getLogin);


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
router.post('/signup', ensureGuest, authController.postSignup);

// Authenticate user and establish session
router.post('/login', ensureGuest, authController.postLogin);

// Log out user and destroy session
router.post('/logout', ensureAuth, authController.logout);


// ===== POST - CREATE =====

// Create a donation with optional image upload
router.post('/donate', ensureAuth, upload.single('image'), donationsController.createDonation);

// Create a comment
router.post('/donations/:id/comments', ensureAuth, commentsController.createComment);

// Create a donation request
router.post('/donations/:id/requests', ensureAuth, requestsController.createRequest);


// ===== PUT - UPDATE DONATIONS =====

// Update an existing donation
router.put('/donations/:id', ensureAuth, donationsController.updateDonation);

// Mark donation as claimed
router.put('/donations/:id/claim', ensureAuth, donationsController.markAsClaimed);


// ===== PUT - UPDATE PROFILE =====

// Update profile information and image
router.put('/profile', ensureAuth, upload.single('profileImage'), profileController.updateProfile);


// ===== PUT - UPDATE REQUESTS =====

// Accept donation request
router.put('/requests/:id/accept', ensureAuth, requestsController.acceptRequest);

// Decline donation request
router.put('/requests/:id/decline', ensureAuth, requestsController.declineRequest);

// Cancel donation request
router.put('/requests/:id/cancel', ensureAuth, requestsController.cancelRequest);

// Complete donation request
router.put('/requests/:id/complete', ensureAuth, requestsController.completeRequest);

// Update private pickup instructions
router.put('/requests/:id/pickup', ensureAuth, requestsController.updatePickupInstructions);


// ===== DELETE - REMOVE =====

// Delete an existing donation
router.delete('/donations/:id', ensureAuth, donationsController.deleteDonation);

// Delete a comment
router.delete('/comments/:id', ensureAuth, commentsController.deleteComment);

// Remove profile picture
router.delete('/profile/image', ensureAuth, profileController.removeProfilePicture);


// ===== EXPORT ROUTER =====

module.exports = router;