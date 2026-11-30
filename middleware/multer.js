// Import the Multer package.
const multer = require('multer');

// Temporarily store uploaded files on the server.
const storage = multer.diskStorage({});

// Configure Multer and establish upload restrictions.
module.exports = multer({
    storage: storage,

    // Limit uploaded images to 5 MB.
    limits: {
        fileSize: 10 * 1024 * 1024
    },

    // Only accept supported image types.
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only JPEG, PNG, and WebP images are allowed."));
        }
    }
});