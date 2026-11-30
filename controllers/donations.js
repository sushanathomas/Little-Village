/* This file contains the logic for creating, retrieving,
updating, and deleting donation records (CRUD). */

//Import our exported model. Move up one directory, and matched our folder and filename. 
const mongoose = require('mongoose');
const Donation = require('../models/Donation');
const Comment = require('../models/Comment');
const Request = require('../models/Request');
const cloudinary = require('../middleware/cloudinary');
const fs = require('node:fs/promises');



// CREATE - Upload an image and save a new donation
const createDonation = async (req, res) => {
    let result;
    let donationCreated = false;

    try {
        // Upload donation image to Cloudinary
        if (req.file) {
            result = await cloudinary.uploader.upload(req.file.path, {
                folder: "little-village",
                resource_type: "image",
                allowed_formats: ["jpg", "jpeg", "png", "webp"]
            });
        }

        // Create a donation associated with the authenticated user
        await Donation.create({
            user: req.user._id,
            title: req.body.title,
            description: req.body.description,
            category: req.body.category,
            ageRange: req.body.ageRange,
            condition: req.body.condition,
            location: req.body.location,
            zipCode: req.body.zipCode,
            image: result ? result.secure_url : "",
            cloudinaryId: result ? result.public_id : "",
            available: true,
            status: 'Available',
            acceptedRequest: null
        });

        donationCreated = true;

        res.redirect('/browse');

    } catch (err) {
        console.error(err);

        // Remove uploaded image if donation creation fails
        if (result && !donationCreated) {
            try {
                await cloudinary.uploader.destroy(result.public_id);
            } catch (cleanupErr) {
                console.error(cleanupErr);
            }
        }

        res.status(500).send("Unable to create donation. Please try again.");

    } finally {
        // Remove the temporary image file
        if (req.file) {
            try {
                await fs.unlink(req.file.path);
            } catch (cleanupErr) {
                console.error(cleanupErr);
            }
        }
    }
};

// READ - Retrieve available donations with search and filters
const getDonations = async (req, res) => {
    try {
        const search = typeof req.query.search === 'string'
            ? req.query.search.trim().slice(0, 100)
            : '';

        const category = typeof req.query.category === 'string'
            ? req.query.category
            : '';

        const condition = typeof req.query.condition === 'string'
            ? req.query.condition
            : '';

        const ageRange = typeof req.query.ageRange === 'string'
            ? req.query.ageRange
            : '';

        // Only display available donations
        const filter = {
            available: true,
            status: 'Available'
        };

        // Apply selected filters
        if (category) {
            filter.category = category;
        }

        if (condition) {
            filter.condition = condition;
        }

        if (ageRange) {
            filter.ageRange = ageRange;
        }

        // Search across donation information
        if (search) {
            const searchWords = search.split(/\s+/);

            filter.$and = searchWords.map(word => {

                const escapedWord = word.replace(
                    /[.*+?^${}()|[\]\\]/g,
                    '\\$&'
                );

                const searchPattern = new RegExp(escapedWord, 'i');

                if (word.toLowerCase() === 'new') {
                    return {
                        condition: 'New'
                    };
                }

                return {
                    $or: [
                        { title: searchPattern },
                        { description: searchPattern },
                        { category: searchPattern },
                        { condition: searchPattern },
                        { ageRange: searchPattern },
                        { location: searchPattern },
                        { zipCode: searchPattern }
                    ]
                };
            });
        }

        const donations = await Donation.find(filter)
            .sort({ createdAt: -1 });

        res.render('browse', {
            donations,
            search,
            category,
            condition,
            ageRange
        });

    } catch (err) {
        console.error(err);

        res.status(500).render('error', {
            message: 'Unable to retrieve donations.'
        });
    }
};

// READ - Retrieve donations, incoming and outgoing requests
const getDashboard = async (req, res) => {
    try {
        const donations = await Donation.find({
            user: req.user._id
        }).sort({ createdAt: -1 });

        const donationIds = donations.map(donation => donation._id);

        // Requests received for the user's donations
        const incomingRequests = await Request.find({
            donation: { $in: donationIds }
        })
            .populate('donation', 'title status image')
            .populate('requester', 'userName profileImage')
            .sort({ createdAt: -1 });

        // Requests submitted by the authenticated user
        const outgoingRequests = await Request.find({
            requester: req.user._id
        })
            .populate('donation', 'title status image location')
            .sort({ createdAt: -1 });

        res.render('dashboard', {
            donations,
            incomingRequests,
            outgoingRequests
        });

    } catch (err) {
        console.error(err);

        res.status(500).render('error', {
            message: 'Unable to retrieve your dashboard.'
        });
    }
};

// READ - Retrieve a donation for editing
const getEditDonation = async (req, res) => {
    try {
        // Validate the donation ID
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).send("Invalid donation ID.");
        }

        // Find the donation and verify ownership
        const donation = await Donation.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!donation) {
            return res.status(404).send("Donation not found.");
        }

        res.render('edit', { donation });

    } catch (err) {
        console.error(err);
        res.status(500).send("Unable to retrieve donation.");
    }
};

// UPDATE - Modify an existing donation
const updateDonation = async (req, res) => {
    try {
        // Validate the donation ID
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).send("Invalid donation ID.");
        }

        // Update the donation only if the user owns it
        const donation = await Donation.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user._id
            },
            {
                $set: {
                    title: req.body.title,
                    description: req.body.description,
                    category: req.body.category,
                    ageRange: req.body.ageRange,
                    condition: req.body.condition,
                    location: req.body.location,
                    zipCode: req.body.zipCode
                }
            },
            {
                runValidators: true,
                new: true
            }
        );

        if (!donation) {
            return res.status(404).send("Donation not found.");
        }

        res.redirect('/dashboard');

    } catch (err) {
        if (err.name === 'ValidationError' || err.name === 'CastError') {
            return res.status(400).send("Please provide valid donation information.");
        }

        console.error(err);
        res.status(500).send("Unable to update donation.");
    }
};

// DELETE - Remove a donation and its associated records
const deleteDonation = async (req, res) => {
    try {
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).render('error', {
                message: 'Invalid donation ID.'
            });
        }

        let deletedDonation;

        await mongoose.connection.transaction(async (session) => {

            // Verify ownership and prevent deletion during a reservation
            deletedDonation = await Donation.findOneAndDelete(
                {
                    _id: req.params.id,
                    user: req.user._id,
                    status: { $ne: 'Reserved' }
                },
                { session }
            );

            if (!deletedDonation) {
                throw Object.assign(
                    new Error('Donation not found or currently reserved.'),
                    { status: 409 }
                );
            }

            // Remove associated comments
            await Comment.deleteMany(
                { donation: deletedDonation._id },
                { session }
            );

            // Remove associated requests
            await Request.deleteMany(
                { donation: deletedDonation._id },
                { session }
            );

        });

        // Remove the image after the database transaction succeeds
        if (deletedDonation.cloudinaryId) {
            try {
                await cloudinary.uploader.destroy(
                    deletedDonation.cloudinaryId
                );
            } catch (imageError) {
                console.error('Image cleanup failed:', imageError);
            }
        }

        res.redirect('/dashboard');

    } catch (err) {
        console.error(err);

        res.status(err.status || 500).render('error', {
            message: err.status
                ? err.message
                : 'Unable to delete this donation.'
        });
    }
};

// UPDATE - Manually mark a donation as claimed
const markAsClaimed = async (req, res) => {
    try {
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).render('error', {
                message: 'Invalid donation ID.'
            });
        }

        await mongoose.connection.transaction(async (session) => {

            // Verify ownership and availability
            const donation = await Donation.findOneAndUpdate(
                {
                    _id: req.params.id,
                    user: req.user._id,
                    available: true,
                    status: 'Available',
                    acceptedRequest: null
                },
                {
                    $set: {
                        available: false,
                        status: 'Claimed'
                    }
                },
                {
                    new: true,
                    runValidators: true,
                    session
                }
            );

            if (!donation) {
                throw Object.assign(
                    new Error('Donation not found or no longer available.'),
                    { status: 404 }
                );
            }

            // Close pending requests for the claimed donation
            await Request.updateMany(
                {
                    donation: donation._id,
                    status: 'Pending'
                },
                {
                    $set: {
                        status: 'Declined'
                    }
                },
                {
                    runValidators: true,
                    session
                }
            );

        });

        res.redirect('/dashboard');

    } catch (err) {
        console.error(err);

        res.status(err.status || 500).render('error', {
            message: err.status
                ? err.message
                : 'Unable to update this donation.'
        });
    }
};

// Retrieve an individual donation, its donor, and associated comments
const getDonationDetails = async (req, res) => {
    try {
        // Validate the donation ID
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).render('error', {
                message: 'Invalid donation ID.'
            });
        }

        // Retrieve the donation and donor information
        const donation = await Donation.findById(req.params.id)
            .populate('user', 'userName');

        if (!donation) {
            return res.status(404).render('error', {
                message: 'Donation not found.'
            });
        }

        // Retrieve comments and their authors
        const comments = await Comment.find({
            donation: req.params.id
        })
            .populate('user', 'userName profileImage')
            .sort({ createdAt: -1 });

        // Render the donation and its comments
        res.render('donationDetails', {
            donation,
            comments
        });

    } catch (err) {
        console.error(err);

        res.status(500).render('error', {
            message: 'Unable to retrieve donation details.'
        });
    }
};

// Export donation controller functions
module.exports = {
    createDonation,
    getDonations,
    getDashboard,
    getEditDonation,
    updateDonation,
    deleteDonation,
    markAsClaimed,
    getDonationDetails
};