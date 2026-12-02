// Import the Multer package
const multer = require('multer');

// Temporarily store uploaded files on the server
const storage = multer.diskStorage({});

// Configure Multer and establish upload restrictions
module.exports = multer({
    storage: storage,

    // Restrict upload size and form fields
    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 1,
        fields: 15,
        fieldSize: 10 * 1024,
        parts: 16
    },

    // Only accept supported image types
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp',
            'image/avif'
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Only JPEG, PNG, WebP, and AVIF images are allowed.'));
        }
    }
});

