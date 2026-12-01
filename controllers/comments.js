const Comment = require('../models/Comment');
const Donation = require('../models/Donation');
const mongoose = require('mongoose');

// CREATE - Add a comment to a donation
const createComment = async (req, res) => {
    try {
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).render('error', {
                message: 'Invalid donation ID.'
            });
        }

        const { comment } = req.body || {};

        if (
            typeof comment !== 'string' ||
            !comment.trim() ||
            comment.trim().length > 500
        ) {
            return res.status(400).render('error', {
                message: 'Please enter a comment between 1 and 500 characters.'
            });
        }

        await mongoose.connection.transaction(async (session) => {

            // Verify the donation exists and protect concurrent deletion
            const donation = await Donation.findOneAndUpdate(
                { _id: req.params.id },
                { $inc: { requestVersion: 1 } },
                { new: true, session }
            );

            if (!donation) {
                throw Object.assign(
                    new Error('Donation not found.'),
                    { status: 404 }
                );
            }

            await Comment.create(
                [{
                    donation: donation._id,
                    user: req.user._id,
                    comment: comment.trim()
                }],
                { session }
            );

        });

        res.redirect(`/donations/${req.params.id}`);

    } catch (err) {
        console.error(err);

        res.status(err.status || 500).render('error', {
            message: err.status
                ? err.message
                : 'Unable to add your comment.'
        });
    }
};

// DELETE - Remove a comment belonging to the authenticated user
const deleteComment = async (req, res) => {
    try {
        const commentId = req.params.id;

        // Validate the comment ID
        if (!mongoose.isObjectIdOrHexString(commentId)) {
            return res.status(400).render('error', {
                message: 'Invalid comment ID.'
            });
        }

        // Delete the comment only if the user owns it
        const comment = await Comment.findOneAndDelete({
            _id: commentId,
            user: req.user._id
        });

        if (!comment) {
            return res.status(404).render('error', {
                message: 'Comment not found.'
            });
        }

        res.redirect(`/donations/${comment.donation}`);

    } catch (err) {
        console.error(err);

        res.status(500).render('error', {
            message: 'Unable to delete your comment.'
        });
    }
};

// Export comment controller functions
module.exports = {
    createComment,
    deleteComment
};