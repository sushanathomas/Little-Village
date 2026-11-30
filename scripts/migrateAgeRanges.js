require('dotenv').config({
    path: './config/.env'
});

const mongoose = require('mongoose');
const Donation = require('../models/Donation');

// Add age ranges to existing donation records
const migrateAgeRanges = async () => {
    try {
        await mongoose.connect(process.env.DB_STRING);

        // Protect the production database
        if (mongoose.connection.name !== 'LittleVillageDev') {
            throw new Error(
                'Migration stopped: Incorrect database.'
            );
        }

        console.log(
            'Connected to database:',
            mongoose.connection.name
        );

        const result = await Donation.updateMany(
            {
                $or: [
                    { ageRange: { $exists: false } },
                    { ageRange: null },
                    { ageRange: '' }
                ]
            },
            {
                $set: {
                    ageRange: 'Not Specified'
                }
            },
            {
                runValidators: true
            }
        );

        console.log('Donations matched:', result.matchedCount);
        console.log('Donations updated:', result.modifiedCount);
        console.log('Age range migration completed.');

    } catch (err) {
        console.error('Migration failed:', err.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

migrateAgeRanges();