const { rateLimit } = require('express-rate-limit');

// Limit repeated login attempts
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 3,
    message: 'Too many login attempts. Please try again in 15 minutes.'
});

// Limit repeated account registrations
const signupLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 5,
    message: 'Too many registration attempts. Please try again in an hour.'
});

// Limit REST API requests
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    message: {
        message: 'Too many API requests. Please try again in 15 minutes.'
    }
});

// Limit external product searches
const productLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: 'Too many product searches. Please try again in 15 minutes.'
});

module.exports = {
    loginLimiter,
    signupLimiter,
    apiLimiter,
    productLimiter
};