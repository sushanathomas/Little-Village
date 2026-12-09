const mongoose = require('mongoose');

const RequestSchema = new mongoose.Schema({

    donation: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Donation',
        required: true
    },

    requester: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    status: {
        type: String,
        enum: ['Pending', 'Accepted', 'Declined', 'Cancelled', 'Completed'],
        default: 'Pending',
        required: true
    },

    // Optional note sent to the donor with the request.
    message: {
        type: String,
        trim: true,
        maxlength: 300,
        default: ''
    },

    pickupInstructions: {
        type: String,
        trim: true,
        maxlength: 500,
        default: ''
    }

}, { timestamps: true });

// Prevent duplicate active requests
RequestSchema.index(
    { donation: 1, requester: 1 },
    {
        unique: true,
        partialFilterExpression: {
            status: { $in: ['Pending', 'Accepted'] }
        }
    }
);

// Allow only one accepted request per donation
RequestSchema.index(
    { donation: 1 },
    {
        unique: true,
        partialFilterExpression: {
            status: 'Accepted'
        }
    }
);

module.exports = mongoose.model('Request', RequestSchema);