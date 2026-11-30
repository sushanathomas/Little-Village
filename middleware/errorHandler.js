const multer = require('multer');

// Handle application and image upload errors
const errorHandler = (err, req, res, next) => {

    if (res.headersSent) {
        return next(err);
    }

    // Handle Multer upload errors
    if (err instanceof multer.MulterError) {

        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(413).render('error', {
                message: 'Your image is too large. Please select an image under 10 MB.'
            });
        }

        return res.status(400).render('error', {
            message: 'Unable to upload your image. Please check your file and try again.'
        });
    }

    // Handle unsupported image formats
    if (err.message === 'Only JPEG, PNG, and WebP images are allowed.') {
        return res.status(400).render('error', {
            message: 'Please upload a JPEG, PNG, or WebP image.'
        });
    }

    // Handle unexpected server errors
    console.error(err);

    res.status(500).render('error', {
        message: 'Something went wrong. Please try again.'
    });
};

module.exports = errorHandler;