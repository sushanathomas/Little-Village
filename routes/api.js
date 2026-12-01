const express = require('express');
const router = express.Router();
const apiController = require('../controllers/api');

// GET - All available donations
router.get('/donations', apiController.getDonations);

// GET - Single available donation
router.get('/donations/:id', apiController.getDonation);

module.exports = router;