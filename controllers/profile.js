// Import dependencies
const User = require('../models/User');
const mongoose = require('mongoose');
const Donation = require('../models/Donation');
const cloudinary = require('../middleware/cloudinary');
const fs = require('node:fs/promises');

// READ - Display the profile editing page
const getEditProfile = (req, res) => {
    res.render('editProfile');
};

// UPDATE - Update the authenticated user's profile
const updateProfile = async (req, res) => {
    let result;
    let profileUpdated = false;

    try {
        const { userName, location, bio } = req.body || {};

        // Validate profile information
        if (
            typeof userName !== 'string' ||
            typeof location !== 'string' ||
            typeof bio !== 'string'
        ) {
            return res.status(400).send("Invalid profile information.");
        }

        if (!userName.trim() || userName.trim().length > 80) {
            return res.status(400).send("Please provide a valid name.");
        }

        if (location.trim().length > 100 || bio.trim().length > 250) {
            return res.status(400).send("Profile information exceeds the character limit.");
        }

        // Prepare updated profile information
        const updatedProfile = {
            userName: userName.trim(),
            location: location.trim(),
            bio: bio.trim()
        };

        // Upload a new profile picture if provided
        if (req.file) {
            result = await cloudinary.uploader.upload(req.file.path, {
                folder: "little-village/profiles",
                resource_type: "image",
                allowed_formats: ["jpg", "jpeg", "png", "webp"]
            });

            updatedProfile.profileImage = result.secure_url;
            updatedProfile.profileCloudinaryId = result.public_id;
        }

        // Update the profile and retrieve the previous information
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { $set: updatedProfile },
            {
                runValidators: true,
                new: false
            }
        );

        if (!user) {
            if (result) {
                await cloudinary.uploader.destroy(result.public_id);
            }

            return res.status(404).send("User not found.");
        }

        profileUpdated = true;

        // Remove the previous profile picture after a successful update
        if (result && user.profileCloudinaryId) {
            try {
                await cloudinary.uploader.destroy(user.profileCloudinaryId);
            } catch (cleanupErr) {
                console.error("Profile image cleanup failed:", cleanupErr);
            }
        }

        res.redirect('/dashboard');

    } catch (err) {
        console.error(err);

        // Remove the new image if the profile update fails
        if (result && !profileUpdated) {
            try {
                await cloudinary.uploader.destroy(result.public_id);
            } catch (cleanupErr) {
                console.error(cleanupErr);
            }
        }

        res.status(500).send("Unable to update profile.");

    } finally {
        // Remove the temporary uploaded file
        if (req.file) {
            try {
                await fs.unlink(req.file.path);
            } catch (cleanupErr) {
                console.error(cleanupErr);
            }
        }
    }
};

// DELETE - Remove the authenticated user's profile picture
const removeProfilePicture = async (req, res) => {
    try {
        // Clear the profile image information
        const user = await User.findByIdAndUpdate(
            req.user._id,
            {
                $set: {
                    profileImage: "",
                    profileCloudinaryId: ""
                }
            },
            { new: false }
        );

        if (!user) {
            return res.status(404).send("User not found.");
        }

        // Remove the previous image from Cloudinary
        if (user.profileCloudinaryId) {
            try {
                await cloudinary.uploader.destroy(user.profileCloudinaryId);
            } catch (cleanupErr) {
                console.error("Profile image cleanup failed:", cleanupErr);
            }
        }

        res.redirect('/dashboard');

    } catch (err) {
        console.error(err);
        res.status(500).send("Unable to remove profile picture.");
    }
};

const updateFavorite = async (req, res, next) => {
    const donationId = req.params.id;
    const favorite = req.body.favorite;

    if (!mongoose.isObjectIdOrHexString(donationId)) {
        return res.status(400).send('Invalid donation ID.');
    }

    if (favorite !== 'true' && favorite !== 'false') {
        return res.status(400).send('Choose whether to save or remove the favorite.');
    }

    try {
        if (favorite === 'true') {
            const donation = await Donation.exists({ _id: donationId });

            if (!donation) {
                return res.status(404).send('Donation not found.');
            }

            await User.findByIdAndUpdate(req.user._id, {
                $addToSet: { savedDonations: donationId }
            });
        } else {
            await User.findByIdAndUpdate(req.user._id, {
                $pull: { savedDonations: donationId }
            });
        }

        return res.redirect(`/donations/${donationId}`);
    } catch (err) {
        return next(err);
    }
};

// Export profile controller functions
module.exports = {
    getEditProfile,
    updateProfile,
    removeProfilePicture,
    updateFavorite
};