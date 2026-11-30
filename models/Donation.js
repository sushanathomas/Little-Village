// Imports Mongoose to work with MongoDB.
const mongoose = require('mongoose');
// Creates a Mongoose schema that defines the structure of a donation.
const DonationSchema = new mongoose.Schema({
    // Reference the user who created the donation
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
        type: String, //The catergory must be text. 
        required: true, //A catergory must be provided. 
        enum: [ //enum stands for enumeration. It restricts a field to a predefined set of acceptable values. 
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
        match: /^[0-9]{5}$/, // Validates that the ZIP code contains exactly five digits. 
    },
    // URL of the uploaded donation image.
    image: {
        type: String,
        default: ""
    },
    // Cloudinary identifier for managing the uploaded image.
    cloudinaryId: {
        type: String,
        default: ""
    },
    available: {
        type: Boolean,
        default: true
    },
    createdAt: { // Automatically records the date and time a donation is created.
        type: Date,
        default: Date.now
    }
}); // Closes our DonationSchema.

module.exports = mongoose.model('Donation', DonationSchema);
// Creates and exports the Donation model.

/* What i've buildt
Step 1 - Donation Form: User enters information. 

Step 2 - Donation Controller: Processes the submitted data. 

Step 3 - Donation.js : Defines and validate data. 

Step 4 - MongoDB: Stores the donation document. 
*/