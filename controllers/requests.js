const mongoose = require('mongoose');
const Request = require('../models/Request');
const Donation = require('../models/Donation');
const User = require('../models/User');


// CREATE - Submit a donation request
const createRequest = async (req, res) => {
    try {
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).render('error', {
                message: 'Invalid donation ID.'
            });
        }

        // Validate the optional message before opening the transaction.
        const { message = '' } = req.body || {};
        if (typeof message !== 'string' || message.trim().length > 300) {
            return res.status(400).render('error', {
                message: 'Please keep your message to the donor to 300 characters or fewer.'
            });
        }

        await mongoose.connection.transaction(async (session) => {

            // Verify availability and protect concurrent updates
            const donation = await Donation.findOneAndUpdate(
                {
                    _id: req.params.id,
                    available: true,
                    status: 'Available',
                    acceptedRequest: null
                },
                {
                    $inc: { requestVersion: 1 }
                },
                {
                    // Return the donation after MongoDB updates it.
                    returnDocument: 'after',
                    session
                }
            );

            if (!donation) {
                throw Object.assign(
                    new Error('This donation is no longer available.'),
                    { status: 409 }
                );
            }

            // Verify the donation has a valid owner
            if (!donation.user || !await User.exists({
                _id: donation.user
            }).session(session)) {
                throw Object.assign(
                    new Error('This donation cannot receive requests.'),
                    { status: 400 }
                );
            }

            // Prevent users from requesting their own donations
            if (donation.user.equals(req.user._id)) {
                throw Object.assign(
                    new Error('You cannot request your own donation.'),
                    { status: 403 }
                );
            }

            // Prevent duplicate active requests
            const existingRequest = await Request.findOne({
                donation: donation._id,
                requester: req.user._id,
                status: { $in: ['Pending', 'Accepted'] }
            }).session(session);

            if (existingRequest) {
                throw Object.assign(
                    new Error('You already have an active request for this donation.'),
                    { status: 409 }
                );
            }

            await Request.create(
                [{
                    donation: donation._id,
                    requester: req.user._id,
                    message: message.trim(),
                    status: 'Pending'
                }],
                { session }
            );

        });

        res.redirect('/dashboard');

    } catch (err) {
        console.error(err);

        if (err.code === 11000) {
            return res.status(409).render('error', {
                message: 'You already have an active request for this donation.'
            });
        }

        res.status(err.status || 500).render('error', {
            message: err.status
                ? err.message
                : 'Unable to submit your request.'
        });
    }
};

// UPDATE - Accept a donation request and reserve the donation
const acceptRequest = async (req, res) => {
    try {
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).render('error', {
                message: 'Invalid request ID.'
            });
        }

        // Update the donation and requests together
        await mongoose.connection.transaction(async (session) => {

            const request = await Request.findOne({
                _id: req.params.id,
                status: 'Pending'
            }).session(session);

            if (!request) {
                throw Object.assign(
                    new Error('Pending request not found.'),
                    { status: 404 }
                );
            }
            // Verify the recipient's account still exists
            if (!await User.exists({
                _id: request.requester
            }).session(session)) {
                throw Object.assign(
                    new Error('The requester account is no longer available.'),
                    { status: 409 }
                );
            }

            // Verify ownership and reserve the donation
            const donation = await Donation.findOneAndUpdate(
                {
                    _id: request.donation,
                    user: req.user._id,
                    available: true,
                    status: 'Available',
                    acceptedRequest: null
                },
                {
                    $set: {
                        available: false,
                        status: 'Reserved',
                        acceptedRequest: request._id
                    }
                },
                {
                    new: true,
                    runValidators: true,
                    session
                }
            );

            if (!donation) {
                throw Object.assign(
                    new Error('You cannot accept this request or the donation is unavailable.'),
                    { status: 409 }
                );
            }

            // Accept the selected request
            request.status = 'Accepted';
            await request.save({ session });

            // Decline all competing pending requests
            await Request.updateMany(
                {
                    donation: donation._id,
                    _id: { $ne: request._id },
                    status: 'Pending'
                },
                {
                    $set: { status: 'Declined' }
                },
                {
                    runValidators: true,
                    session
                }
            );

        });

        res.redirect('/dashboard');

    } catch (err) {
        console.error(err);

        res.status(err.status || (err.code === 11000 ? 409 : 500))
            .render('error', {
                message: err.status
                    ? err.message
                    : 'Unable to accept this request. Please try again.'
            });
    }
};

// UPDATE - Decline a pending donation request
const declineRequest = async (req, res) => {
    try {
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).render('error', {
                message: 'Invalid request ID.'
            });
        }

        const request = await Request.findById(req.params.id);

        if (!request) {
            return res.status(404).render('error', {
                message: 'Request not found.'
            });
        }

        // Verify donation ownership
        const donation = await Donation.findOne({
            _id: request.donation,
            user: req.user._id
        });

        if (!donation) {
            return res.status(403).render('error', {
                message: 'You cannot decline this request.'
            });
        }

        // Update pending requests only
        const updatedRequest = await Request.findOneAndUpdate(
            {
                _id: request._id,
                status: 'Pending'
            },
            {
                $set: { status: 'Declined' }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedRequest) {
            return res.status(409).render('error', {
                message: 'This request is no longer pending.'
            });
        }

        res.redirect('/dashboard');

    } catch (err) {
        console.error(err);

        res.status(500).render('error', {
            message: 'Unable to decline this request.'
        });
    }
};

// UPDATE - Cancel a request and release its reservation
const cancelRequest = async (req, res) => {
    try {
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).render('error', {
                message: 'Invalid request ID.'
            });
        }

        await mongoose.connection.transaction(async (session) => {

            const request = await Request.findOne({
                _id: req.params.id,
                requester: req.user._id,
                status: { $in: ['Pending', 'Accepted'] }
            }).session(session);

            if (!request) {
                throw Object.assign(
                    new Error('Active request not found.'),
                    { status: 404 }
                );
            }

            // Release the donation if the request was accepted
            if (request.status === 'Accepted') {

                const donation = await Donation.findOneAndUpdate(
                    {
                        _id: request.donation,
                        status: 'Reserved',
                        available: false,
                        acceptedRequest: request._id
                    },
                    {
                        $set: {
                            available: true,
                            status: 'Available',
                            acceptedRequest: null
                        }
                    },
                    {
                        new: true,
                        runValidators: true,
                        session
                    }
                );

                if (!donation) {
                    throw Object.assign(
                        new Error('Unable to release this reservation.'),
                        { status: 409 }
                    );
                }
            }

            request.status = 'Cancelled';
            request.pickupInstructions = '';

            await request.save({ session });

        });

        res.redirect('/dashboard');

    } catch (err) {
        console.error(err);

        res.status(err.status || 500).render('error', {
            message: err.status
                ? err.message
                : 'Unable to cancel this request.'
        });
    }
};

// UPDATE - Complete a donation handoff
const completeRequest = async (req, res) => {
    try {
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).render('error', {
                message: 'Invalid request ID.'
            });
        }

        await mongoose.connection.transaction(async (session) => {

            const request = await Request.findOne({
                _id: req.params.id,
                status: 'Accepted'
            }).session(session);

            if (!request) {
                throw Object.assign(
                    new Error('Accepted request not found.'),
                    { status: 404 }
                );
            }

            // Verify ownership and complete the donation
            const donation = await Donation.findOneAndUpdate(
                {
                    _id: request.donation,
                    user: req.user._id,
                    status: 'Reserved',
                    available: false,
                    acceptedRequest: request._id
                },
                {
                    $set: {
                        available: false,
                        status: 'Claimed'
                    }
                },
                {
                    new: true,
                    runValidators: true,
                    session
                }
            );

            if (!donation) {
                throw Object.assign(
                    new Error('You cannot complete this donation.'),
                    { status: 409 }
                );
            }

            request.status = 'Completed';
            request.pickupInstructions = '';

            await request.save({ session });

        });

        res.redirect('/dashboard');

    } catch (err) {
        console.error(err);

        res.status(err.status || 500).render('error', {
            message: err.status
                ? err.message
                : 'Unable to complete this donation.'
        });
    }
};

// UPDATE - Save private pickup instructions
const updatePickupInstructions = async (req, res) => {
    try {
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).render('error', {
                message: 'Invalid request ID.'
            });
        }

        const { pickupInstructions } = req.body || {};

        if (
            typeof pickupInstructions !== 'string' ||
            !pickupInstructions.trim() ||
            pickupInstructions.trim().length > 500
        ) {
            return res.status(400).render('error', {
                message: 'Please provide pickup instructions between 1 and 500 characters.'
            });
        }

        const request = await Request.findOne({
            _id: req.params.id,
            status: 'Accepted'
        });

        if (!request) {
            return res.status(404).render('error', {
                message: 'Accepted request not found.'
            });
        }

        // Verify donation ownership and reservation
        const donation = await Donation.findOne({
            _id: request.donation,
            user: req.user._id,
            status: 'Reserved',
            acceptedRequest: request._id
        });

        if (!donation) {
            return res.status(403).render('error', {
                message: 'You cannot update these pickup instructions.'
            });
        }

        const updatedRequest = await Request.findOneAndUpdate(
            {
                _id: request._id,
                status: 'Accepted'
            },
            {
                $set: {
                    pickupInstructions: pickupInstructions.trim()
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedRequest) {
            return res.status(409).render('error', {
                message: 'This request is no longer accepted.'
            });
        }

        res.redirect('/dashboard');

    } catch (err) {
        console.error(err);

        res.status(500).render('error', {
            message: 'Unable to save pickup instructions.'
        });
    }
};


module.exports = {
    createRequest,
    acceptRequest,
    declineRequest,
    cancelRequest,
    completeRequest,
    updatePickupInstructions
};
