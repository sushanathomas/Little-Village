const Donation = require('../models/Donation');
const mongoose = require('mongoose');

// GET - Retrieve all available donations
const getDonations = async (req, res) => {
    try {
        const donations = await Donation.find({
            available: true,
            status: 'Available'
        })
            .select('title description category ageRange condition location zipCode image status createdAt')
            .sort({ createdAt: -1 })
            .limit(100);

        res.status(200).json(donations);

    } catch (err) {
        console.error(err);

        res.status(500).json({
            message: 'Unable to retrieve donations.'
        });
    }
};

// GET - Retrieve a single available donation
const getDonation = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid donation ID.'
            });
        }

        const donation = await Donation.findOne({
            _id: req.params.id,
            available: true,
            status: 'Available'
        }).select('title description category ageRange condition location zipCode image status createdAt');

        if (!donation) {
            return res.status(404).json({
                message: 'Donation not found.'
            });
        }

        res.status(200).json(donation);

    } catch (err) {
        console.error(err);

        res.status(500).json({
            message: 'Unable to retrieve donation.'
        });
    }
};

module.exports = {
    getDonations,
    getDonation
};