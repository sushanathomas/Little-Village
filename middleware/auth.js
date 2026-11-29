// Allow access to authenticated users only
const ensureAuth = (req, res, next) => {
    if (req.isAuthenticated()) {
        return next(); //This function tells Express to continue to the next middlewear or route handle. 
    }

    req.flash('errors', 'Please log in to continue.');
    return res.redirect('/login');
};

// Allow access to guests only
const ensureGuest = (req, res, next) => {
    if (!req.isAuthenticated()) {
        return next();
    }

    return res.redirect('/browse');
};

// Export authentication middleware
module.exports = {
    ensureAuth,
    ensureGuest
};