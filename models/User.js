const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

// Define the User schema
const UserSchema = new mongoose.Schema({
    userName: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    // Optional user profile information
    location: {
        type: String,
        trim: true,
        default: ""
    },
    bio: {
        type: String,
        trim: true,
        maxlength: 250,
        default: ""
    },

    // Profile image information
    profileImage: {
        type: String,
        default: ""
    },
    profileCloudinaryId: {
        type: String,
        default: ""
    },
    savedDonations: [
        {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Donation'
        }
    ],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Hash the password before saving the user
UserSchema.pre('save', async function () {
    if (!this.isModified('password')) {
        return;
    }

    this.password = await bcrypt.hash(this.password, 12);
});

// Compare the entered password with the stored password
UserSchema.methods.comparePassword = async function (password) {
    return bcrypt.compare(password, this.password);
};

// Export the User model
module.exports = mongoose.model('User', UserSchema);