const crypto = require('node:crypto');
const fs = require('node:fs/promises');

// Generate a CSRF token for the current session
const generateToken = (req, res, next) => {
    if (!req.session.csrfToken) {
        req.session.csrfToken = crypto.randomBytes(32).toString('hex');
    }

    res.locals.csrfToken = req.session.csrfToken;

    next();
};

// Verify the token before allowing changes
const verifyToken = async (req, res, next) => {
    const submittedToken = req.body?._csrf;
    const sessionToken = req.session?.csrfToken;

    if (
        typeof submittedToken === 'string' &&
        typeof sessionToken === 'string' &&
        /^[a-f0-9]{64}$/.test(submittedToken) &&
        /^[a-f0-9]{64}$/.test(sessionToken)
    ) {
        const submitted = Buffer.from(submittedToken, 'hex');
        const expected = Buffer.from(sessionToken, 'hex');

        if (crypto.timingSafeEqual(submitted, expected)) {
            return next();
        }
    }

    // Remove temporary uploads when verification fails
    if (req.file) {
        try {
            await fs.unlink(req.file.path);
        } catch (err) {
            console.error('Temporary file cleanup failed:', err);
        }
    }

    return res.status(403).render('error', {
        message: 'Invalid or expired security token. Please refresh the page and try again.'
    });
};

module.exports = {
    generateToken,
    verifyToken
};

