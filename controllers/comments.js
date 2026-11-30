const Comment = require('../models/Comment');
const Donation = require('../models/Donation');
const mongoose = require('mongoose');

// CREATE - Add a comment to an existing donation
const createComment = async (req, res) => {
    try {
        const donationId = req.params.id;
        const comment = req.body.comment;

        // Validate the donation ID
        if (!mongoose.isObjectIdOrHexString(donationId)) {
            return res.status(400).render('error', {
                message: 'Invalid donation ID.'
            });
        }

        // Validate the comment
        if (
            typeof comment !== 'string' ||
            !comment.trim() ||
            comment.trim().length > 500
        ) {
            return res.status(400).render('error', {
                message: 'Please enter a comment between 1 and 500 characters.'
            });
        }

        // Verify that the donation exists
        const donation = await Donation.findById(donationId);

        if (!donation) {
            return res.status(404).render('error', {
                message: 'Donation not found.'
            });
        }

        // Save the comment with its associated user and donation
        await Comment.create({
            donation: donationId,
            user: req.user._id,
            comment: comment.trim()
        });

        res.redirect(`/donations/${donationId}`);

    } catch (err) {
        console.error(err);

        res.status(500).render('error', {
            message: 'Unable to post your comment.'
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