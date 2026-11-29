const LocalStrategy = require('passport-local').Strategy;
const User = require('../models/User');

module.exports = function (passport) {

    // Authenticate users using their email and password
    passport.use(
        new LocalStrategy(
            { usernameField: 'email' },
            async (email, password, done) => {
                try {
                    // Find the user by email
                    const user = await User.findOne({
                        email: email.trim().toLowerCase()
                    });

                    if (!user) {
                        //If Authentication is unsuccessful and if the user does not exist... 
                        return done(null, false, {
                            message: 'Invalid email or password.'
                        });
                    }

                    // Verify the user's password
                    const isMatch = await user.comparePassword(password);

                    if (!isMatch) {
                        //If Authentication is unsuccessful and if the password does not match 
                        return done(null, false, {
                            message: 'Invalid email or password.'
                        });
                    }
                    // If authentication is successful, return the user
                    return done(null, user);
                  //catch error... 
                } catch (err) {
                    //Handle any unexpected errors during authentication
                    return done(err);
                }
            }
        )
    );

    // Store the user's ID in the session
    passport.serializeUser((user, done) => {
        done(null, user.id);
    });

    // Retrieve the user from MongoDB
    passport.deserializeUser(async (id, done) => {
        try {
            const user = await User.findById(id).select('-password');
            done(null, user || false);
        } catch (err) {
            done(err);
        }
    });
};