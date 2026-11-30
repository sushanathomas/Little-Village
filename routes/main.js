// Import Express and initialize router
const express = require('express');
const router = express.Router();

// Import controllers
const donationsController = require('../controllers/donations');
const authController = require('../controllers/auth');
const profileController = require('../controllers/profile');
const commentsController = require('../controllers/comments');
const requestsController = require('../controllers/requests');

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

// Individual donation details
router.get('/donations/:id', donationsController.getDonationDetails);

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

// Display the authenticated user's personal dashboard
router.get('/dashboard', ensureAuth, donationsController.getDashboard);

// Display donation form for authenticated users
router.get('/donate', ensureAuth, (req, res) => {
    res.render('donate');
});

// Verify authentication, process image upload, and create donation
router.post('/donate', ensureAuth, upload.single('image'), donationsController.createDonation);

// Display the edit form for an owned donation
router.get('/donations/:id/edit', ensureAuth, donationsController.getEditDonation);

// Update an existing donation
router.put('/donations/:id', ensureAuth, donationsController.updateDonation);

// Delete an existing donation
router.delete('/donations/:id', ensureAuth, donationsController.deleteDonation);

// Mark an existing donation as claimed
router.put('/donations/:id/claim', ensureAuth, donationsController.markAsClaimed);

// ===== PROTECTED PROFILE ROUTES =====

// Display the profile editing page
router.get('/profile/edit', ensureAuth, profileController.getEditProfile);

// Update profile information and process profile image uploads
router.put('/profile', ensureAuth, upload.single('profileImage'), profileController.updateProfile);

// Remove the authenticated user's profile picture
router.delete('/profile/image', ensureAuth, profileController.removeProfilePicture);

// ===== COMMENT ROUTES =====

// Create a comment on a donation
router.post('/donations/:id/comments', ensureAuth, commentsController.createComment);

// Delete an authenticated user's comment
router.delete('/comments/:id', ensureAuth, commentsController.deleteComment);

// Donation request routes
router.post('/donations/:id/requests', ensureAuth, requestsController.createRequest);

router.put('/requests/:id/accept', ensureAuth, requestsController.acceptRequest);

router.put('/requests/:id/decline', ensureAuth, requestsController.declineRequest);

router.put('/requests/:id/cancel', ensureAuth, requestsController.cancelRequest);

router.put('/requests/:id/complete', ensureAuth, requestsController.completeRequest);

router.put('/requests/:id/pickup', ensureAuth, requestsController.updatePickupInstructions);

// Export router
module.exports = router;