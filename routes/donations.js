// Set up the router for URLs that start with /donations.
const express = require('express');
const router = express.Router();

// Controllers handle donation, favorite, comment, and request actions.
const donationsController = require('../controllers/donations');
const profileController = require('../controllers/profile');
const commentsController = require('../controllers/comments');
const requestsController = require('../controllers/requests');

// Protected routes use these checks before running their controllers.
const { ensureAuth } = require('../middleware/auth');
const { verifyToken } = require('../middleware/csrf');

// ===== READ =====

// Show an individual donation.
router.get('/:id', donationsController.getDonationDetails);

// Show the edit form for a donation.
router.get('/:id/edit', ensureAuth, donationsController.getEditDonation);

// ===== CREATE =====

// Post a comment on a donation.
router.post('/:id/comments', ensureAuth, verifyToken, commentsController.createComment);

// Request a donation as the signed-in member.
router.post('/:id/requests', ensureAuth, verifyToken, requestsController.createRequest);

// ===== UPDATE =====

// Save changes from the donation edit form.
router.put('/:id', ensureAuth, verifyToken, donationsController.updateDonation);

// Save or remove a donation from the member's favorites.
router.put('/:id/favorite', ensureAuth, verifyToken, profileController.updateFavorite);

// Mark a donation as claimed.
router.put('/:id/claim', ensureAuth, verifyToken, donationsController.markAsClaimed);

// ===== DELETE =====

// Delete a donation.
router.delete('/:id', ensureAuth, verifyToken, donationsController.deleteDonation);

// Export this router so server.js can connect it to /donations.
module.exports = router;