/* This file contains the logic for creating, retrieving,
updating, and deleting donation records (CRUD). */

//Import our exported model. Move up one directory, and matched our folder and filename. 
const Donation = require('../models/Donation'); 
const cloudinary = require('../middleware/cloudinary');
const fs = require('node:fs/promises');

// CREATE - Upload an image and save a new donation.
const createDonation = async (req, res) => {
    let result;

    try {
        // Upload the image to Cloudinary if one was provided.
        if (req.file) {
            result = await cloudinary.uploader.upload(req.file.path, {
                folder: "little-village",
                resource_type: "image",
                allowed_formats: ["jpg", "jpeg", "png", "webp"]
            });
        }

        // Create and save the donation in MongoDB.
        await Donation.create({
            title: req.body.title,
            description: req.body.description,
            category: req.body.category,
            condition: req.body.condition,
            location: req.body.location,
            zipCode: req.body.zipCode,
            image: result ? result.secure_url : "",
            cloudinaryId: result ? result.public_id : ""
        });

        // Redirect after successfully saving the donation.
        res.redirect('/browse');

    } catch (err) {
        console.error(err);

        // Remove the uploaded image if saving the donation fails.
        if (result) {
            try {
                await cloudinary.uploader.destroy(result.public_id);
            } catch (cleanupErr) {
                console.error(cleanupErr);
            }
        }

        res.status(500).send("Unable to create donation. Please try again.");

    } finally {
        // Remove the temporary file from our server.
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

module.exports = {
    createDonation,
    getDonations
}; 