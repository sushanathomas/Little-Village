// Import the Cloudinary package.
const cloudinary = require('cloudinary').v2;

// Configure Cloudinary using our environment variables.
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
});

// Export Cloudinary so other files can use it.
module.exports = cloudinary;