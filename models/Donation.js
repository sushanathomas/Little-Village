const mongoose = require('mongoose');

// Defines the structure and validation rules for donations.
const DonationSchema = new mongoose.Schema({
    // References the user who created the donation.
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true,
        enum: [
            "Books",
            "Baby Clothing",
            "Bath & Hygiene",
            "Baby gear",
            "Diapers & Wipes",
            "Feeding Essentials",
            "Maternity & Postpartum",
            "Sleep Essentials",
            "Toys & Development",
            "Other Essentials"
        ]
    },
    ageRange: {
        type: String,
        enum: [
            '0-3 Months',
            '3-6 Months',
            '6-12 Months',
            '12-24 Months',
            '24-36 Months',
            'All Ages',
            'Not Specified'
        ],
        default: 'Not Specified'
    },
    condition: {
        type: String,
        required: true,
        enum: [
            "New",
            "Like new",
            "Good",
            "Fair"
        ]
    },
    location: {
        type: String,
        required: true,
        enum: [
            "Boston",
            "Roslindale",
            "Roxbury",
            "Dorchester",
            "Mattapan",
            "Downtown",
            "Charlestown",
            "West Roxbury",
            "Hyde Park",
            "Jamaica Plain",
            "Brighton",
            "Allston",
            "Mission Hill",
            "South Boston",
            "East Boston",
            "Chinatown",
            "North End",
            "West End",
            "Fenway",
            "Back Bay",
            "Beacon Hill",
            "Kenmore",
            "Central Boston"
        ]
    },
    zipCode: {
        type: String,
        required: true,
        match: /^[0-9]{5}$/
    },
    // Stores the uploaded image URL.
    image: {
        type: String,
        default: ""
    },
    // Stores the Cloudinary image identifier.
    cloudinaryId: {
        type: String,
        default: ""
    },
    // Maintains compatibility with existing marketplace functionality.
    available: {
        type: Boolean,
        default: true
    },
    // Tracks the donation throughout the request lifecycle.
    status: {
        type: String,
        enum: ['Available', 'Reserved', 'Claimed']
    },
    // References the request accepted by the donor.
    acceptedRequest: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Request',
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    requestVersion: {
        type: Number,
        default: 0
    }
});

module.exports = mongoose.model('Donation', DonationSchema);