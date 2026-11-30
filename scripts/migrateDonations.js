require('dotenv').config({ path: './config/.env' });

const mongoose = require('mongoose');
const Donation = require('../models/Donation');

// Updates existing donations to support the request system.
async function migrateDonations() {
    try {
        await mongoose.connect(process.env.DB_STRING);

        // Prevent accidental changes to production data.
        if (mongoose.connection.name !== 'LittleVillageDev') {
            throw new Error('Migration must run on LittleVillageDev.');
        }

        console.log('Connected to:', mongoose.connection.name);

        // Update existing available donations.
        const availableDonations = await Donation.updateMany(
            {
                available: true,
                status: { $exists: false },
                acceptedRequest: null
            },
            {
                $set: {
                    status: 'Available',
                    acceptedRequest: null
                }
            },
            { runValidators: true }
        );

        // Update existing claimed donations.
        const claimedDonations = await Donation.updateMany(
            {
                available: false,
                status: { $exists: false },
                acceptedRequest: null
            },
            {
                $set: {
                    status: 'Claimed',
                    acceptedRequest: null
                }
            },
            { runValidators: true }
        );

        console.log(
            'Available donations updated:',
            availableDonations.modifiedCount
        );

        console.log(
            'Claimed donations updated:',
            claimedDonations.modifiedCount
        );

        console.log('Migration completed successfully.');

    } catch (err) {
        console.error('Migration failed:', err.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

migrateDonations();