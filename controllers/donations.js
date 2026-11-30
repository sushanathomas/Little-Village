/* This file contains the logic for creating, retrieving,
updating, and deleting donation records (CRUD). */

//Import our exported model. Move up one directory, and matched our folder and filename. 
const Donation = require('../models/Donation');
const Comment = require('../models/Comment');
const cloudinary = require('../middleware/cloudinary');
const fs = require('node:fs/promises');
const mongoose = require('mongoose');

// CREATE - Upload an image and save a new donation
const createDonation = async (req, res) => {
    let result;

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
            condition: req.body.condition,
            location: req.body.location,
            zipCode: req.body.zipCode,
            image: result ? result.secure_url : "",
            cloudinaryId: result ? result.public_id : ""
        });

        res.redirect('/browse');

    } catch (err) {
        console.error(err);

        // Remove uploaded image if donation creation fails
        if (result) {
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

// READ - Retrieve, search, and filter available donations.
const getDonations = async (req, res) => {
    try {
        // Retrieve the search term from the URL.
        const search = typeof req.query.search === "string"
            ? req.query.search.trim().slice(0, 100)
            : "";

        // Only retrieve available donations.
        const filter = { available: true };

        // Retrieve the selected category and condition.
        const category = typeof req.query.category === "string"
            ? req.query.category : "";

        const condition = typeof req.query.condition === "string"
            ? req.query.condition : "";

        // Filter donations by category.
        if (category) {
            filter.category = category;
        }

        // Filter donations by condition.
        if (condition) {
            filter.condition = condition;
        }

        // Check if the user entered a search term.
        if (search) {
            const words = search.split(/\s+/);

            filter.$and = words.map(word => {

                // Match new items by their exact condition.
                if (word.toLowerCase() === "new") {
                    return { condition: "New" };
                }

                // Escape special characters for safe keyword matching.
                const keyword = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

                return {
                    $or: [
                        { title: { $regex: keyword, $options: "i" } },
                        { description: { $regex: keyword, $options: "i" } },
                        { category: { $regex: keyword, $options: "i" } },
                        { condition: { $regex: keyword, $options: "i" } },
                        { location: { $regex: keyword, $options: "i" } },
                        { zipCode: { $regex: keyword, $options: "i" } }
                    ]
                };
            });
        }

        // Retrieve donations matching our filters.
        const donations = await Donation.find(filter);

        // Render the marketplace with the matching donations.
        res.render("browse", {
            donations,
            search,
            category,
            condition
        });

    } catch (err) {
        console.error(err);
        res.status(500).send("Unable to retrieve donations. Please try again.");
    }
};

// READ - Retrieve donations belonging to the authenticated user
const getDashboard = async (req, res) => {
    try {
        // Find donations owned by the logged-in user
        const donations = await Donation.find({
            user: req.user._id
        }).sort({ createdAt: -1 });

        // Render the personal dashboard
        res.render('dashboard', { donations });

    } catch (err) {
        console.error(err);
        res.status(500).send("Unable to retrieve your donations.");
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

// DELETE - Remove a donation, its comments, and associated image
const deleteDonation = async (req, res) => {
    try {
        // Validate the donation ID
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).send("Invalid donation ID.");
        }

        // Delete the donation only if the user owns it
        const donation = await Donation.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!donation) {
            return res.status(404).send("Donation not found.");
        }

        // Remove all comments associated with the donation
        await Comment.deleteMany({
            donation: donation._id
        });

        // Remove the associated image from Cloudinary
        if (donation.cloudinaryId) {
            try {
                await cloudinary.uploader.destroy(donation.cloudinaryId);
            } catch (cleanupErr) {
                console.error("Cloudinary cleanup failed:", cleanupErr);
            }
        }

        res.redirect('/dashboard');

    } catch (err) {
        console.error(err);
        res.status(500).send("Unable to delete donation.");
    }
};

// UPDATE - Mark an existing donation as claimed
const markAsClaimed = async (req, res) => {
    try {
        // Validate the donation ID
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).send("Invalid donation ID.");
        }

        // Update availability only if the user owns the donation
        const donation = await Donation.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user._id
            },
            {
                $set: { available: false }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!donation) {
            return res.status(404).send("Donation not found.");
        }

        res.redirect('/dashboard');

    } catch (err) {
        console.error(err);
        res.status(500).send("Unable to update donation availability.");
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